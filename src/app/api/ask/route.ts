import Anthropic from "@anthropic-ai/sdk";
import { MOODS } from "@/content/moods";
import { getMoodShloks, getShlokById } from "@/lib/gita";
import { askClaude, isClaudeConfigured } from "@/lib/ask/claude";
import { detectCrisis, rankMoods } from "@/lib/ask/local-matcher";
import { MAX_QUESTION_LENGTH, type AskError, type AskResponse } from "@/lib/ask/types";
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

/** Random picks from the famous verses of a mood, so answers vary across all chapters. */
function pickVaried(list: Shlok[], n: number): Shlok[] {
  const famous = list.filter((s) => s.highlight);
  const pool = famous.length >= n ? famous : list;
  return [...pool].sort(() => Math.random() - 0.5).slice(0, n);
}

/** Keyword-based answer: used without an API key, or when the API fails. */
function offlineAnswer(question: string): AskResponse {
  const crisis = detectCrisis(question);
  const [top, second] = rankMoods(question);
  const moodId = (top ?? "shanti") as MoodId;
  const mood = MOODS.find((m) => m.id === moodId)!;

  const primary = pickVaried(getMoodShloks(moodId), second ? 2 : 3);
  const extra = second ? pickVaried(getMoodShloks(second as MoodId).filter((s) => !primary.includes(s)), 1) : [];
  const shloks = crisis ? getMoodShloks("dukh").slice(0, 1) : [...primary, ...extra];

  const guidance = crisis
    ? "Jo tum feel kar rahe ho, woh bahut bhaari hai — aur tumhe yeh akele nahi uthana. Abhi kisi apne ko call karo, ya Tele-MANAS (14416, free, 24x7) pe baat karo. Tumhari zindagi keemti hai. 🙏"
    : `${mood.emoji} ${mood.tagline} Neeche ke shlok aaram se padho — aur ek line chuno jo aaj ke liye tumhari ho.`;

  return {
    source: "offline",
    crisis,
    guidance,
    results: shloks.map((shlok) => ({ shlok, why: "" })),
  };
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (rateLimited(ip)) {
    return json({ error: "Thoda ruk jao — bahut saare sawaal ho gaye. 10 minute baad phir try karo." }, 429);
  }

  let question: unknown;
  try {
    ({ question } = await request.json());
  } catch {
    return json({ error: "Galat request" }, 400);
  }
  if (typeof question !== "string" || question.trim().length < 3) {
    return json({ error: "Apni baat thodi detail mein likho 🙂" }, 400);
  }
  const q = question.trim().slice(0, MAX_QUESTION_LENGTH);

  if (!isClaudeConfigured()) return json(offlineAnswer(q));

  try {
    const answer = await askClaude(q);
    if (!answer) return json(offlineAnswer(q));
    const results = answer.picks.flatMap((p) => {
      const shlok = getShlokById(p.id);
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
    return json(offlineAnswer(q));
  }
}
