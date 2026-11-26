"use client";

import type { Lang } from "@/i18n/config";
import type { AskError, AskResponse, ChatList, ChatTurn } from "./types";

/**
 * Browser side of "Gita se poochho": conversations live in the member's account (see /api/ask).
 * Every call resolves (never throws): `{ ok: false, error }` carries a message ready to show.
 */
export type Result<T> = { ok: true; data: T } | { ok: false; error: AskError };

const LEGACY_KEY = "gita-scroll:ask:v1";

async function call<T>(input: string, init: RequestInit | undefined, netError: string): Promise<Result<T>> {
  try {
    const res = await fetch(input, { ...init, cache: "no-store" });
    const body = (await res.json().catch(() => null)) as (T & Partial<AskError>) | null;
    if (!res.ok || !body || typeof body.error === "string") {
      const error: AskError = body && typeof body.error === "string" ? (body as AskError) : { error: netError };
      if (res.status === 401) error.code = "login";
      return { ok: false, error };
    }
    return { ok: true, data: body };
  } catch {
    return { ok: false, error: { error: netError } };
  }
}

const jsonInit = (method: string, body?: unknown): RequestInit => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: body === undefined ? undefined : JSON.stringify(body),
});

export const askApi = {
  list: (lang: Lang, netError: string) => call<ChatList>(`/api/ask?lang=${lang}`, undefined, netError),
  open: (chatId: string, lang: Lang, netError: string) =>
    call<{ turns: ChatTurn[] }>(`/api/ask?lang=${lang}&chat=${encodeURIComponent(chatId)}`, undefined, netError),
  ask: (question: string, chatId: string | null, lang: Lang, netError: string) =>
    call<AskResponse>("/api/ask", jsonInit("POST", { question, chatId, lang }), netError),
  remove: (chatId: string, lang: Lang, netError: string) =>
    call<{ ok: true }>(`/api/ask?lang=${lang}&chat=${encodeURIComponent(chatId)}`, jsonInit("DELETE"), netError),
  clearAll: (lang: Lang, netError: string) => call<{ ok: true }>(`/api/ask?lang=${lang}&all=1`, jsonInit("DELETE"), netError),
};

/** Conversations used to be kept on the phone only; they now live in the account. */
export function forgetLegacyHistory() {
  try {
    localStorage.removeItem(LEGACY_KEY);
  } catch {
    // storage blocked: nothing to forget
  }
}
