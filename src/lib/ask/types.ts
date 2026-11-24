import type { Shlok } from "@/types/gita";

export const MAX_QUESTION_LENGTH = 600;

/** What /api/ask returns to the browser. */
export interface AskResponse {
  /** "ai" = answered by Claude, "offline" = local keyword matcher (no API key / API error). */
  source: "ai" | "offline";
  /** The message suggests the person may be in danger — the UI shows helplines first. */
  crisis: boolean;
  guidance: string;
  /** `why` is empty in offline mode (no personalised reason available). */
  results: { shlok: Shlok; why: string }[];
}

export interface AskError {
  error: string;
}
