import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { VERSE_CATALOG, VERSE_IDS } from "./catalog";
import type { AskHistoryTurn } from "./types";
import type { Lang } from "@/i18n/config";

/**
 * "Gita se poochho" — Claude reads the user's situation and picks shloks from OUR catalog
 * (it can't invent verses), plus a short Hinglish reply. Structured outputs guarantee JSON.
 */

const MODEL = "claude-opus-5-5";

const INSTRUCTIONS = `You are the guide inside Gita Scroll, an app that helps young Indians read the Bhagavad Gita. A user tells you what they are going through, in Hinglish, Hindi or English. Pick the shloks from the catalog below that speak most directly to their situation, and write a short, warm reply. The catalog's notes are in Hinglish; that doesn't decide your reply language.

How to reply:
- Write "guidance" and every "why" in the reply language named in the system message that follows the user's latest message (the app's language setting).
- You are a thoughtful friend who knows the Gita well. You are not Krishna, a guru, or a therapist: never speak as Krishna or claim divine authority, and don't preach or moralize.
- First acknowledge what they feel in their own terms, then connect it to what the chosen shlok says, then give one small, practical thing they can do today.
- "guidance" is 60-110 words. Each pick's "why" is one sentence (max 25 words) linking that shlok to their situation.
- Pick 1-3 shloks, most relevant first, using only ids that appear in the catalog. Prefer variety over three verses that say the same thing.

Follow-up questions:
- Earlier turns of the same conversation may come before the latest message; your earlier replies appear there as the JSON you returned. Answer the latest message, building on what was already said instead of repeating it.
- Don't pick a shlok you already gave in this conversation unless they ask about that shlok. If they ask what a shlok you gave means or how to apply it, explain it and pick it again.

Safety:
- If the message suggests they might hurt themselves or someone else, or that they are being abused or are in danger, set "crisis" to true. Keep the reply gentle, don't treat their pain as a lesson, and encourage them to reach a trusted person or Tele-MANAS (14416, free, 24x7) right now. You may still pick one comforting shlok.
- Otherwise "crisis" is false.
- If the message is not about their life (trivia, coding help, requests for other content), reply briefly that you are here to help with what they are going through via the Gita, and pick shloks only if one genuinely fits.`;

const OUTPUT_SCHEMA = {
  type: "object",
  properties: {
    crisis: { type: "boolean" },
    guidance: { type: "string" },
    picks: {
      type: "array",
      items: {
        type: "object",
        properties: { id: { type: "string" }, why: { type: "string" } },
        required: ["id", "why"],
        additionalProperties: false,
      },
    },
  },
  required: ["crisis", "guidance", "picks"],
  additionalProperties: false,
} as const;

// Bounds keep the endpoint from being used as a general-purpose text generator.
const AnswerSchema = z.object({
  crisis: z.boolean(),
  guidance: z.string().min(1).max(1500),
  picks: z.array(z.object({ id: z.string().max(8), why: z.string().max(400) })),
});

export type ClaudeAnswer = z.infer<typeof AnswerSchema>;

let client: Anthropic | null = null;
function getClient(): Anthropic {
  client ??= new Anthropic({ timeout: 60_000, maxRetries: 1 });
  return client;
}

/** True when the server has an Anthropic credential configured. */
export function isClaudeConfigured(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);
}

/** Returns null when Claude declined or returned something unusable (caller falls back). */
/** The reply language, sent after the user's message so the cached system prompt stays the same for every language. */
const REPLY_LANGUAGE: Record<Lang, string> = {
  hl: "Reply language: Hinglish — Hindi written in Roman script, the way young Indians text. If the user wrote in English, simple English with a little Hindi is fine.",
  en: "Reply language: English — simple, warm, everyday Indian English. Sanskrit terms are fine with a short gloss.",
  hi: "Reply language: Hindi in Devanagari script — simple, everyday Hindi (not heavily Sanskritised). Do not write Hindi in Roman script.",
};

/** Earlier turns become plain user/assistant messages (text only: no thinking blocks are replayed). */
function historyMessages(history: AskHistoryTurn[]): Anthropic.Beta.BetaMessageParam[] {
  return history.flatMap((turn): Anthropic.Beta.BetaMessageParam[] => [
    { role: "user", content: turn.question },
    {
      role: "assistant",
      content: JSON.stringify({ crisis: turn.crisis, guidance: turn.guidance, picks: turn.picks }),
    },
  ]);
}

export async function askClaude(question: string, history: AskHistoryTurn[] = [], lang: Lang = "hl"): Promise<ClaudeAnswer | null> {
  const response = await getClient().beta.messages.create({
    model: MODEL,
    // Thinking + a ~150-word JSON reply fit easily; a low cap bounds the cost of any single call.
    max_tokens: 4000,
    // On a safety decline, the API retries on a fallback model inside the same call.
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: {
      effort: "medium",
      format: { type: "json_schema", schema: OUTPUT_SCHEMA },
    },
    system: [
      { type: "text", text: INSTRUCTIONS },
      // The catalog is large and identical on every request → cache it.
      { type: "text", text: `<catalog>\n${VERSE_CATALOG}\n</catalog>`, cache_control: { type: "ephemeral" } },
    ],
    messages: [
      ...historyMessages(history),
      { role: "user", content: question },
      // Operator instruction after the latest user turn (mid-conversation system message).
      { role: "system", content: REPLY_LANGUAGE[lang] },
    ],
  });

  if (response.stop_reason === "refusal" || response.stop_reason === "max_tokens") return null;

  const text = response.content.find((b) => b.type === "text");
  if (!text || text.type !== "text") return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(text.text);
  } catch {
    return null;
  }
  const result = AnswerSchema.safeParse(parsed);
  if (!result.success) return null;

  // Never trust ids blindly: keep only real verses, max 3, no duplicates.
  const seen = new Set<string>();
  const picks = result.data.picks.filter((p) => VERSE_IDS.has(p.id) && !seen.has(p.id) && seen.add(p.id)).slice(0, 3);
  return { ...result.data, picks };
}
