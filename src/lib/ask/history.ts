"use client";

import { useSyncExternalStore } from "react";
import type { AskHistoryTurn, AskResponse } from "./types";

/**
 * "Gita se poochho" conversations, kept only on this phone (localStorage) — never on our server.
 * Phase 2 can sync this per user; the shape is already one record per conversation.
 */

export interface AskTurn {
  question: string;
  answer: AskResponse;
  /** epoch ms */
  at: number;
}

export interface Conversation {
  id: string;
  turns: AskTurn[];
  /** epoch ms of the last turn, for sorting */
  updatedAt: number;
}

const KEY = "gita-scroll:ask:v1";
const MAX_CONVERSATIONS = 20;

let conversations: Conversation[] = [];
let loaded = false;
const listeners = new Set<() => void>();
const EMPTY: Conversation[] = [];

function load(): Conversation[] {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as Conversation[]) : [];
    return Array.isArray(parsed) ? parsed.filter((c) => c && Array.isArray(c.turns) && c.turns.length > 0) : [];
  } catch {
    return [];
  }
}

function ensureLoaded() {
  if (!loaded && typeof window !== "undefined") {
    conversations = load();
    loaded = true;
  }
}

function save(next: Conversation[]) {
  conversations = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage full or blocked — keep it in memory for this visit.
  }
  for (const l of listeners) l();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      conversations = load();
      for (const l of listeners) l();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** Newest first. Empty while prerendering/hydrating. */
export function useConversations(): Conversation[] {
  return useSyncExternalStore(
    subscribe,
    () => {
      ensureLoaded();
      return conversations;
    },
    () => EMPTY,
  );
}

function newId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export const askHistory = {
  /** Adds a turn to an existing conversation, or starts a new one. Returns the conversation id. */
  addTurn(conversationId: string | null, entry: Omit<AskTurn, "at">): string {
    ensureLoaded();
    const turn: AskTurn = { ...entry, at: Date.now() };
    const existing = conversationId ? conversations.find((c) => c.id === conversationId) : undefined;
    const updated: Conversation = existing
      ? { ...existing, turns: [...existing.turns, turn], updatedAt: turn.at }
      : { id: newId(), turns: [turn], updatedAt: turn.at };
    save([updated, ...conversations.filter((c) => c.id !== updated.id)].slice(0, MAX_CONVERSATIONS));
    return updated.id;
  },

  remove(conversationId: string) {
    ensureLoaded();
    save(conversations.filter((c) => c.id !== conversationId));
  },

  clear() {
    save([]);
  },
};

/** What the server needs from earlier turns for a follow-up: the text and the picked ids, not the shlok bodies. */
export function toHistory(turns: AskTurn[], max: number): AskHistoryTurn[] {
  return turns.slice(-max).map((t) => ({
    question: t.question,
    guidance: t.answer.guidance,
    crisis: t.answer.crisis,
    picks: t.answer.results.map((r) => ({ id: r.shlok.id, why: r.why })),
    sig: t.answer.sig,
  }));
}
