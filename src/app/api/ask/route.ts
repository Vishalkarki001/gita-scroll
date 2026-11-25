import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { getMood, getMoodShloks, getShlokById } from "@/lib/gita";
import { isLang, type Lang } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { askClaude, isClaudeConfigured } from "@/lib/ask/claude";
import { detectCrisis, rankMoods } from "@/lib/ask/local-matcher";
import { MAX_HISTORY_TURNS, MAX_QUESTION_LENGTH, type AskError, type AskHistoryTurn, type AskResponse } from "@/lib/ask/types";
import type { MoodId, Shlok } from "@/types/gita";

// ---- Simple per-IP rate limit (per server instance; use Redis/Upstash in production) ----
const WINDOW_MS = 10 * 60_000;
const MAX_PER_WINDOW = 12;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5_000) hits.clear(); // memory guard
  return recent.length > MAX_PER_WINDOW;
}

function json(body: AskResponse | AskError, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

/** Earlier turns sent back by the browser. Anything malformed is dropped, never trusted. */
const HistorySchema = z
  .array(
    z.object({
      question: z.string().trim().min(1).max(MAX_QUESTION_LENGTH),
      guidance: z.string().max(2000),
      crisis: z.boolean(),
      picks: z.array(z.object({ id: z.string().max(8), why: z.string().max(400) })).max(3),
    }),
  )
  .max(20);

function parseHistory(raw: unknown): AskHistoryTurn[] {
  const parsed = HistorySchema.safeParse(raw ?? []);
  if (!parsed.success) return [];
  return parsed.data.slice(-MAX_HISTORY_TURNS).map((t) => ({
    ...t,
    picks: t.picks.filter((p) => getShlokById(p.id)),
  }));
}

/** Random picks from the famous verses of a mood, so answers vary across all chapters. */
function pickVaried(list: Shlok[], n: number): Shlok[] {
  const famous = list.filter((s) => s.highlight);
  const pool = famous.length >= n ? famous : list;
  return [...pool].sort(() => Math.random() - 0.5).slice(0, n);
}

/** Keyword-based answer: used without an API key, or when the API fails. */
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
  let question: unknown;
  let rawHistory: unknown;
  let rawLang: unknown;
  try {
    ({ question, history: rawHistory, lang: rawLang } = await request.json());
  } catch {
    return json({ error: getDict("hl").ask.badRequest }, 400);
  }
  const lang: Lang = typeof rawLang === "string" && isLang(rawLang) ? rawLang : "hl";
  const t = getDict(lang);

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (rateLimited(ip)) return json({ error: t.ask.rateLimited }, 429);

  if (typeof question !== "string" || question.trim().length < 3) {
    return json({ error: t.ask.tooShort }, 400);
  }
  const q = question.trim().slice(0, MAX_QUESTION_LENGTH);
  const history = parseHistory(rawHistory);

  if (!isClaudeConfigured()) return json(offlineAnswer(q, lang));

  try {
    const answer = await askClaude(q, history, lang);
    if (!answer) return json(offlineAnswer(q, lang));
    const results = answer.picks.flatMap((p) => {
      const shlok = getShlokById(p.id, lang);
      return shlok ? [{ shlok, why: p.why }] : [];
    });
    // Keyword crisis check is a safety net on top of the model's judgement.
    return json({ source: "ai", crisis: answer.crisis || detectCrisis(q), guidance: answer.guidance, results });
  } catch (error) {
    if (error instanceof Anthropic.APIError) {
      console.error(`[ask] Claude API error ${error.status}: ${error.message}`);
    } else {
      console.error("[ask] unexpected error", error);
    }
    return json(offlineAnswer(q, lang));
  }
}
