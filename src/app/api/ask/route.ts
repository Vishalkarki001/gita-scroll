import Anthropic from "@anthropic-ai/sdk";
import { getMood, getMoodShloks, getShlokById } from "@/lib/gita";
import { DEFAULT_LANG, isLang, type Lang } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { askClaude, isClaudeConfigured } from "@/lib/ask/claude";
import { detectCrisis, rankMoods } from "@/lib/ask/local-matcher";
import { historySecret, signTurn, verifyTurn } from "@/lib/ask/signature";
import { createSupabaseServer } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import {
  MAX_HISTORY_TURNS,
  MAX_QUESTION_LENGTH,
  type AskAnswer,
  type AskError,
  type AskHistoryTurn,
  type AskResponse,
  type AskUsage,
  type ChatList,
  type ChatSummary,
  type ChatTurn,
} from "@/lib/ask/types";
import type { MoodId, Shlok } from "@/types/gita";

/*
 * /api/ask — "Gita se poochho" for signed-in members (the session is checked here: API routes
 * don't pass through the proxy).
 *   GET                 → saved conversations + today's usage
 *   GET ?chat=<id>      → one conversation's questions and answers
 *   POST                → ask (new conversation, or continue one with chatId)
 *   DELETE ?chat=<id>   → delete a conversation; DELETE ?all=1 → delete all
 *
 * Limits: questions per person per day and per conversation are enforced by the database
 * (ask_begin), so they hold across server instances and can't be changed by a caller. On top:
 * a per-IP burst limit and a per-instance daily AI budget (memory). Also set a monthly spend
 * limit in the Anthropic console — that is the only hard cap on cost.
 */
const MAX_BODY_BYTES = 32 * 1024;
const WINDOW_MS = 10 * 60_000;
const MAX_PER_WINDOW = 12;
const MAX_TRACKED_IPS = 5_000;
/** AI answers per instance per day; after that everyone gets the free offline answer. */
const DAILY_AI_LIMIT = Number(process.env.ASK_DAILY_AI_LIMIT ?? 500);

const hits = new Map<string, number[]>();
let aiDay = "";
let aiCount = 0;

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.delete(ip); // re-insert so Map order = least recently seen first
  hits.set(ip, recent);
  // Memory guard: forget the least recently seen IPs, never everyone at once.
  for (const key of hits.keys()) {
    if (hits.size <= MAX_TRACKED_IPS) break;
    hits.delete(key);
  }
  return recent.length > MAX_PER_WINDOW;
}

/** True while today's AI budget lasts; counts this request. */
function takeAiBudget(): boolean {
  const today = new Date().toISOString().slice(0, 10);
  if (today !== aiDay) {
    aiDay = today;
    aiCount = 0;
  }
  aiCount++;
  return aiCount <= DAILY_AI_LIMIT;
}

function clientIp(request: Request): string {
  // Vercel sets x-real-ip; x-forwarded-for's first entry is the client behind Vercel's proxy.
  return request.headers.get("x-real-ip") || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}

/**
 * Only our own pages may call this from a browser. A JSON content type forces a CORS preflight for
 * other sites (which we never answer), and Sec-Fetch-Site / Origin reject the rest.
 */
function fromOurSite(request: Request): boolean {
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) return false;
  const site = request.headers.get("sec-fetch-site");
  if (site) return site === "same-origin";
  const origin = request.headers.get("origin");
  if (!origin) return true; // non-browser client: the rate limits still apply
  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}

function json(body: AskResponse | AskError | ChatList | { turns: ChatTurn[] } | { ok: true }, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

/** Random picks from the famous verses of a mood, so answers vary across all chapters. */
function pickVaried(list: Shlok[], n: number): Shlok[] {
  const famous = list.filter((s) => s.highlight);
  const pool = famous.length >= n ? famous : list;
  return [...pool].sort(() => Math.random() - 0.5).slice(0, n);
}

/** Keyword-based answer: used without an API key, when the API fails, or when today's AI budget is used up. */
function offlineAnswer(question: string, lang: Lang): AskAnswer {
  const t = getDict(lang);
  const crisis = detectCrisis(question);
  const [top, second] = rankMoods(question);
  const moodId = (top ?? "shanti") as MoodId;
  const mood = getMood(moodId, lang)!;

  const primary = pickVaried(getMoodShloks(moodId, lang), second ? 2 : 3);
  const extra = second ? pickVaried(getMoodShloks(second as MoodId, lang).filter((s) => !primary.includes(s)), 1) : [];
  const shloks = crisis ? getMoodShloks("dukh", lang).slice(0, 1) : [...primary, ...extra];

  const guidance = crisis ? t.ask.offlineCrisis : t.ask.offlineGuidance.replace("{tagline}", mood.tagline);

  return {
    source: "offline",
    crisis,
    guidance,
    results: shloks.map((shlok) => ({ shlok, why: "" })),
  };
}


// ---------------------------------------------------------------------------------------------
// Signed-in member + saved conversations
// ---------------------------------------------------------------------------------------------

type Db = Awaited<ReturnType<typeof createSupabaseServer>>;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The caller's verified session (JWT signature + expiry), or null. */
async function member(): Promise<Db | null> {
  if (!isSupabaseConfigured) return null;
  try {
    const db = await createSupabaseServer();
    const { data } = await db.auth.getClaims();
    return typeof data?.claims?.sub === "string" ? db : null;
  } catch {
    return null;
  }
}

function langOf(raw: unknown): Lang {
  return typeof raw === "string" && isLang(raw) ? raw : DEFAULT_LANG;
}

function loginNeeded(lang: Lang) {
  return json({ error: getDict(lang).ask.loginNeeded, code: "login" }, 401);
}

async function usageOf(db: Db): Promise<AskUsage | null> {
  const { data, error } = await db.rpc("ask_usage");
  if (error || !data) return null;
  const u = data as { used?: number; limit?: number };
  return { used: Number(u.used ?? 0), limit: Number(u.limit ?? 0) };
}

interface TurnRow {
  id: number;
  question: string;
  guidance: string | null;
  picks: { id: string; why: string }[] | null;
  crisis: boolean;
  source: "ai" | "offline" | null;
  sig: string | null;
}

/** A saved answer, with the shloks in the reader's language (ids that no longer exist are skipped). */
function savedAnswer(row: TurnRow, lang: Lang): AskAnswer | null {
  if (row.guidance === null || !row.source) return null;
  const results = (Array.isArray(row.picks) ? row.picks : []).flatMap((p) => {
    const shlok = typeof p?.id === "string" ? getShlokById(p.id, lang) : undefined;
    return shlok ? [{ shlok, why: typeof p.why === "string" ? p.why : "" }] : [];
  });
  return { source: row.source, crisis: row.crisis, guidance: row.guidance, results };
}

/** Earlier turns for the AI: only answers our server signed (see ask_turns.sig). */
async function historyFor(db: Db, chatId: string, beforeTurn: number, secret: string | null): Promise<AskHistoryTurn[]> {
  if (!secret) return [];
  const { data } = await db
    .from("ask_turns")
    .select("id, question, guidance, picks, crisis, source, sig")
    .eq("chat_id", chatId)
    .lt("id", beforeTurn)
    .not("guidance", "is", null)
    .order("id", { ascending: false })
    .limit(MAX_HISTORY_TURNS);
  return ((data ?? []) as TurnRow[])
    .reverse()
    .map((r) => ({ question: r.question, guidance: r.guidance ?? "", crisis: r.crisis, picks: Array.isArray(r.picks) ? r.picks : [], sig: r.sig }))
    .filter((t) => verifyTurn(t, t.sig ?? undefined, secret))
    .map(({ question, guidance, crisis, picks }) => ({ question, guidance, crisis, picks: picks.filter((p) => getShlokById(p.id)) }));
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const lang = langOf(url.searchParams.get("lang"));
  const db = await member();
  if (!db) return loginNeeded(lang);
  const t = getDict(lang);

  try {
    const chat = url.searchParams.get("chat");
    if (chat) {
      if (!UUID.test(chat)) return json({ error: t.ask.badRequest }, 400);
      // Row Level Security: someone else's chat simply returns nothing.
      const { data, error } = await db
        .from("ask_turns")
        .select("id, question, guidance, picks, crisis, source, sig")
        .eq("chat_id", chat)
        .order("id", { ascending: true })
        .limit(100);
      if (error) return json({ error: t.ask.loadError }, 502);
      const turns: ChatTurn[] = ((data ?? []) as TurnRow[]).map((r) => ({ id: r.id, question: r.question, answer: savedAnswer(r, lang) }));
      return json({ turns });
    }

    const [{ data, error }, usage] = await Promise.all([
      db.from("ask_chats").select("id, title, updated_at, ask_turns(count)").order("updated_at", { ascending: false }).limit(50),
      usageOf(db),
    ]);
    if (error || !usage) return json({ error: t.ask.loadError }, 502);
    const chats: ChatSummary[] = (data ?? []).map((c) => ({
      id: c.id as string,
      title: c.title as string,
      updatedAt: c.updated_at as string,
      questions: Number((c.ask_turns as { count: number }[] | null)?.[0]?.count ?? 0),
    }));
    return json({ chats, usage });
  } catch (error) {
    console.error("[ask] list failed", error);
    return json({ error: t.ask.loadError }, 502);
  }
}

export async function DELETE(request: Request) {
  const url = new URL(request.url);
  const lang = langOf(url.searchParams.get("lang"));
  if (!fromOurSite(request)) return json({ error: getDict(lang).ask.badRequest }, 403);
  const db = await member();
  if (!db) return loginNeeded(lang);
  const t = getDict(lang);
  const chat = url.searchParams.get("chat");
  const all = url.searchParams.get("all") === "1";
  if (!all && (!chat || !UUID.test(chat))) return json({ error: t.ask.badRequest }, 400);

  try {
    // Row Level Security limits both to the caller's own conversations.
    const query = db.from("ask_chats").delete();
    const { error } = all ? await query.not("id", "is", null) : await query.eq("id", chat!);
    if (error) return json({ error: t.ask.genericError }, 502);
    return json({ ok: true });
  } catch {
    return json({ error: t.ask.genericError }, 502);
  }
}

export async function POST(request: Request) {
  const fallback = getDict(DEFAULT_LANG).ask;
  if (!fromOurSite(request)) return json({ error: fallback.badRequest }, 403);
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) return json({ error: fallback.badRequest }, 413);

  let question: unknown;
  let rawLang: unknown;
  let rawChat: unknown;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY_BYTES) return json({ error: fallback.badRequest }, 413);
    ({ question, lang: rawLang, chatId: rawChat } = JSON.parse(text));
  } catch {
    return json({ error: fallback.badRequest }, 400);
  }
  const lang = langOf(rawLang);
  const t = getDict(lang);

  const db = await member();
  if (!db) return loginNeeded(lang);
  if (rateLimited(clientIp(request))) return json({ error: t.ask.rateLimited }, 429);

  if (typeof question !== "string" || question.trim().length < 3) {
    return json({ error: t.ask.tooShort }, 400);
  }
  const q = question.trim().slice(0, MAX_QUESTION_LENGTH);
  const chatId = typeof rawChat === "string" && UUID.test(rawChat) ? rawChat : null;
  if (rawChat != null && !chatId) return json({ error: t.ask.badRequest }, 400);

  // The database counts and saves the question in one locked step (daily + per-conversation limits).
  const { data: begun, error: beginError } = await db.rpc("ask_begin", { p_chat: chatId, p_question: q });
  if (beginError || !begun) {
    if (beginError?.code === "P0002") return json({ error: t.ask.chatMissing }, 404);
    console.error("[ask] ask_begin failed", beginError?.message);
    return json({ error: t.ask.genericError }, 503);
  }
  const b = begun as { limited?: boolean; chat_full?: boolean; used?: number; limit?: number; chat_id?: string; turn_id?: number };
  if (b.limited) {
    const usage = { used: Number(b.used ?? 0), limit: Number(b.limit ?? 0) };
    return json({ error: t.ask.dailyLimit.replace("{n}", String(usage.limit)), code: "limit", usage }, 429);
  }
  if (b.chat_full) return json({ error: t.ask.longThread, code: "chatFull" }, 409);
  const turnId = Number(b.turn_id);
  const newChatId = String(b.chat_id);
  const usage: AskUsage = { used: Number(b.used), limit: Number(b.limit) };

  const secret = historySecret();
  let answer: AskAnswer;
  if (!isClaudeConfigured() || !takeAiBudget()) {
    answer = offlineAnswer(q, lang);
  } else {
    try {
      const history = chatId ? await historyFor(db, chatId, turnId, secret) : [];
      const ai = await askClaude(q, history, lang);
      if (!ai) {
        answer = offlineAnswer(q, lang);
      } else {
        const results = ai.picks.flatMap((p) => {
          const shlok = getShlokById(p.id, lang);
          return shlok ? [{ shlok, why: p.why }] : [];
        });
        // Keyword crisis check is a safety net on top of the model's judgement.
        answer = { source: "ai", crisis: ai.crisis || detectCrisis(q), guidance: ai.guidance, results };
      }
    } catch (error) {
      if (error instanceof Anthropic.APIError) console.error(`[ask] Claude API error ${error.status}: ${error.message}`);
      else console.error("[ask] unexpected error", error);
      answer = offlineAnswer(q, lang);
    }
  }

  // Save the answer with our signature, so follow-ups can trust it.
  const picks = answer.results.map((r) => ({ id: r.shlok.id, why: r.why }));
  const sig = secret ? signTurn({ question: q, guidance: answer.guidance, crisis: answer.crisis, picks }, secret) : null;
  const { error: finishError } = await db.rpc("ask_finish", {
    p_turn: turnId,
    p_guidance: answer.guidance,
    p_picks: picks,
    p_crisis: answer.crisis,
    p_source: answer.source,
    p_sig: sig,
  });
  if (finishError) console.error("[ask] ask_finish failed", finishError.message); // the answer is still shown

  return json({ ...answer, chatId: newChatId, usage });
}
