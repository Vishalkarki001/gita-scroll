import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { getMood, getMoodShloks, getShlokById } from "@/lib/gita";
import { isLang, type Lang } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { askClaude, isClaudeConfigured } from "@/lib/ask/claude";
import { detectCrisis, rankMoods } from "@/lib/ask/local-matcher";
import { historySecret, signTurn, verifyTurn } from "@/lib/ask/signature";
import { MAX_HISTORY_TURNS, MAX_QUESTION_LENGTH, type AskError, type AskHistoryTurn, type AskResponse } from "@/lib/ask/types";
import type { MoodId, Shlok } from "@/types/gita";

/*
 * Abuse protection for the one paid endpoint. Limits below are per server instance (memory);
 * a shared limiter (database / KV) comes with phase 2. Also set a monthly spend limit in the
 * Anthropic console — that is the only hard cap on cost.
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

function json(body: AskResponse | AskError, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

/** Earlier turns sent back by the browser. Malformed or unsigned turns are dropped, never trusted. */
const HistorySchema = z
  .array(
    z.object({
      question: z.string().trim().min(1).max(MAX_QUESTION_LENGTH),
      guidance: z.string().max(2000),
      crisis: z.boolean(),
      picks: z.array(z.object({ id: z.string().max(8), why: z.string().max(400) })).max(3),
      sig: z.string().max(100).optional(),
    }),
  )
  .max(20);

function parseHistory(raw: unknown, secret: string | null): AskHistoryTurn[] {
  if (!secret) return [];
  const parsed = HistorySchema.safeParse(raw ?? []);
  if (!parsed.success) return [];
  return parsed.data
    .filter((t) => verifyTurn(t, t.sig, secret))
    .slice(-MAX_HISTORY_TURNS)
    .map((t) => ({
      question: t.question,
      guidance: t.guidance,
      crisis: t.crisis,
      picks: t.picks.filter((p) => getShlokById(p.id)),
    }));
}

/** Adds the signature the browser must send back with this turn for follow-ups. */
function signed(question: string, answer: AskResponse, secret: string | null): AskResponse {
  if (!secret) return answer;
  const picks = answer.results.map((r) => ({ id: r.shlok.id, why: r.why }));
  return { ...answer, sig: signTurn({ question, guidance: answer.guidance, crisis: answer.crisis, picks }, secret) };
}

/** Random picks from the famous verses of a mood, so answers vary across all chapters. */
function pickVaried(list: Shlok[], n: number): Shlok[] {
  const famous = list.filter((s) => s.highlight);
  const pool = famous.length >= n ? famous : list;
  return [...pool].sort(() => Math.random() - 0.5).slice(0, n);
}

/** Keyword-based answer: used without an API key, when the API fails, or when today's AI budget is used up. */
function offlineAnswer(question: string, lang: Lang): AskResponse {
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

export async function POST(request: Request) {
  const fallback = getDict("hl").ask;
  if (!fromOurSite(request)) return json({ error: fallback.badRequest }, 403);
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) return json({ error: fallback.badRequest }, 413);

  let question: unknown;
  let rawHistory: unknown;
  let rawLang: unknown;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY_BYTES) return json({ error: fallback.badRequest }, 413);
    ({ question, history: rawHistory, lang: rawLang } = JSON.parse(text));
  } catch {
    return json({ error: fallback.badRequest }, 400);
  }
  const lang: Lang = typeof rawLang === "string" && isLang(rawLang) ? rawLang : "hl";
  const t = getDict(lang);

  if (rateLimited(clientIp(request))) return json({ error: t.ask.rateLimited }, 429);

  if (typeof question !== "string" || question.trim().length < 3) {
    return json({ error: t.ask.tooShort }, 400);
  }
  const q = question.trim().slice(0, MAX_QUESTION_LENGTH);
  const secret = historySecret();
  const history = parseHistory(rawHistory, secret);

  if (!isClaudeConfigured() || !takeAiBudget()) return json(signed(q, offlineAnswer(q, lang), secret));

  try {
    const answer = await askClaude(q, history, lang);
    if (!answer) return json(signed(q, offlineAnswer(q, lang), secret));
    const results = answer.picks.flatMap((p) => {
      const shlok = getShlokById(p.id, lang);
      return shlok ? [{ shlok, why: p.why }] : [];
    });
    // Keyword crisis check is a safety net on top of the model's judgement.
    const response: AskResponse = { source: "ai", crisis: answer.crisis || detectCrisis(q), guidance: answer.guidance, results };
    return json(signed(q, response, secret));
  } catch (error) {
    if (error instanceof Anthropic.APIError) {
      console.error(`[ask] Claude API error ${error.status}: ${error.message}`);
    } else {
      console.error("[ask] unexpected error", error);
    }
    return json(signed(q, offlineAnswer(q, lang), secret));
  }
}
