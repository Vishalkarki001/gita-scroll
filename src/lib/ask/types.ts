import type { Shlok } from "@/types/gita";

export const MAX_QUESTION_LENGTH = 600;
/** How many earlier turns of a conversation are sent along with a follow-up question. */
export const MAX_HISTORY_TURNS = 4;
/** After this many questions in one conversation, the UI suggests starting a fresh one. */
export const MAX_TURNS_PER_CONVERSATION = 8;

/** One earlier turn, as the browser sends it back for a follow-up (ids only, no shlok text). */
export interface AskHistoryTurn {
  question: string;
  guidance: string;
  crisis: boolean;
  picks: { id: string; why: string }[];
  /** Server signature from the AskResponse; turns without a valid one are ignored. */
  sig?: string;
}

/** Body of POST /api/ask */
export interface AskRequest {
  question: string;
  /** Earlier turns of this conversation, oldest first (max MAX_HISTORY_TURNS). */
  history?: AskHistoryTurn[];
}

/** What /api/ask returns to the browser. */
export interface AskResponse {
  /** "ai" = answered by Claude, "offline" = local keyword matcher (no API key / API error). */
  source: "ai" | "offline";
  /** The message suggests the person may be in danger — the UI shows helplines first. */
  crisis: boolean;
  guidance: string;
  /** `why` is empty in offline mode (no personalised reason available). */
  results: { shlok: Shlok; why: string }[];
  /** HMAC over this turn — sent back with follow-ups so the server can trust the history. */
  sig?: string;
}

export interface AskError {
  error: string;
}
