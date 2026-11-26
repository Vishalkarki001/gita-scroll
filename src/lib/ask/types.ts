import type { Shlok } from "@/types/gita";

export const MAX_QUESTION_LENGTH = 600;
/** How many earlier turns of a conversation are sent to the AI with a follow-up question. */
export const MAX_HISTORY_TURNS = 4;

/** One earlier turn as the AI sees it (ids only, no shlok text). */
export interface AskHistoryTurn {
  question: string;
  guidance: string;
  crisis: boolean;
  picks: { id: string; why: string }[];
}

/** Questions used today / allowed per day (the limit is set in the database). */
export interface AskUsage {
  used: number;
  limit: number;
}

/** Body of POST /api/ask */
export interface AskRequest {
  question: string;
  lang?: string;
  /** Continue this saved conversation; omit to start a new one. */
  chatId?: string | null;
}

/** One answer, ready to show. */
export interface AskAnswer {
  /** "ai" = answered by Claude, "offline" = local keyword matcher (no API key / API error / AI budget used). */
  source: "ai" | "offline";
  /** The message suggests the person may be in danger — the UI shows helplines first. */
  crisis: boolean;
  guidance: string;
  /** `why` is empty in offline mode (no personalised reason available). */
  results: { shlok: Shlok; why: string }[];
}

/** What POST /api/ask returns. */
export interface AskResponse extends AskAnswer {
  chatId: string;
  usage: AskUsage;
}

/** A saved conversation in the list. */
export interface ChatSummary {
  id: string;
  title: string;
  /** ISO time of the last question */
  updatedAt: string;
  questions: number;
}

/** A saved question and its answer (null if the answer never arrived). */
export interface ChatTurn {
  id: number;
  question: string;
  answer: AskAnswer | null;
}

/** GET /api/ask */
export interface ChatList {
  chats: ChatSummary[];
  usage: AskUsage;
}

export interface AskError {
  error: string;
  /** "login" = signed out, "limit" = today's questions used, "chatFull" = start a new conversation */
  code?: "login" | "limit" | "chatFull";
  usage?: AskUsage;
}
