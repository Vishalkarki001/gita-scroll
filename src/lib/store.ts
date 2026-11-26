"use client";

import { useSyncExternalStore } from "react";
import { EMPTY_STREAK, registerActivity, toDayKey, type StreakState } from "./streak";

/**
 * Tiny client store persisted to localStorage. Works without an account; when someone is signed in,
 * src/lib/sync.ts listens to the events below and mirrors each change to their account.
 */

export interface Settings {
  showTransliteration: boolean;
  /** Read the Hinglish meaning aloud after the Sanskrit */
  speakMeaning: boolean;
  textSize: "md" | "lg";
}

export interface AppState {
  version: 1;
  bookmarks: string[];
  /** Unique shlok ids the user has read at least once */
  readIds: string[];
  streak: StreakState;
  /** Distinct shloks read today, for the daily goal */
  today: { day: string; ids: string[] };
  /** Last viewed shlok id per feed, so the feed resumes where you left off */
  positions: Record<string, string>;
  settings: Settings;
  /** Has seen the first-run "swipe up" hint */
  onboarded: boolean;
}

export const DAILY_GOAL = 5;
const KEY = "gita-scroll:v1";

const DEFAULT_STATE: AppState = {
  version: 1,
  bookmarks: [],
  readIds: [],
  streak: EMPTY_STREAK,
  today: { day: "", ids: [] },
  positions: {},
  settings: { showTransliteration: false, speakMeaning: true, textSize: "md" },
  onboarded: false,
};

let state: AppState = DEFAULT_STATE;
let loaded = false;
const listeners = new Set<() => void>();

/** What changed, for the account sync (only changes a person made, not syncs applied from the server). */
export type StoreEvent =
  | { type: "bookmark"; id: string; saved: boolean }
  | { type: "read"; id: string; day: string }
  | { type: "settings"; settings: Settings }
  | { type: "reset" };

const eventListeners = new Set<(e: StoreEvent) => void>();
export function onStoreEvent(listener: (e: StoreEvent) => void): () => void {
  eventListeners.add(listener);
  return () => eventListeners.delete(listener);
}
function notify(e: StoreEvent) {
  for (const l of eventListeners) l(e);
}

/** The current state outside React (for the sync). */
export function getAppState(): AppState {
  ensureLoaded();
  return state;
}

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      settings: { ...DEFAULT_STATE.settings, ...parsed.settings },
      version: 1,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function ensureLoaded() {
  if (!loaded && typeof window !== "undefined") {
    state = load();
    loaded = true;
  }
}

function emit() {
  for (const l of listeners) l();
}

function setState(update: (s: AppState) => AppState) {
  ensureLoaded();
  const next = update(state);
  if (next === state) return;
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage full or blocked (private mode) — keep working in memory.
  }
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      state = load();
      emit();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot() {
  ensureLoaded();
  return state;
}

function getServerSnapshot() {
  return DEFAULT_STATE;
}

export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** True after hydration — use to avoid flashing default values for stored data. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}
const noopSubscribe = () => () => {};

/**
 * Today's local day key on the client, null while prerendering/hydrating.
 * (Reading the clock during render would freeze the date into the static page.)
 */
export function useToday(): string | null {
  return useSyncExternalStore(
    noopSubscribe,
    () => toDayKey(new Date()),
    () => null,
  );
}

// ---------- actions ----------

export const actions = {
  toggleBookmark(id: string) {
    ensureLoaded();
    const saved = !state.bookmarks.includes(id);
    setState((s) => ({
      ...s,
      bookmarks: saved ? [id, ...s.bookmarks] : s.bookmarks.filter((b) => b !== id),
    }));
    notify({ type: "bookmark", id, saved });
  },

  /** Called when a shlok card has been on screen long enough to count as read. */
  markRead(id: string) {
    const day = toDayKey(new Date());
    let counted = false;
    setState((s) => {
      const todayIds = s.today.day === day ? s.today.ids : [];
      if (todayIds.includes(id)) return s;
      counted = true;
      return {
        ...s,
        readIds: s.readIds.includes(id) ? s.readIds : [...s.readIds, id],
        streak: registerActivity(s.streak, day),
        today: { day, ids: [...todayIds, id] },
      };
    });
    if (counted) notify({ type: "read", id, day });
  },

  savePosition(feedKey: string, id: string) {
    setState((s) => (s.positions[feedKey] === id ? s : { ...s, positions: { ...s.positions, [feedKey]: id } }));
  },

  updateSettings(patch: Partial<Settings>) {
    setState((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
    notify({ type: "settings", settings: state.settings });
  },

  markOnboarded() {
    setState((s) => (s.onboarded ? s : { ...s, onboarded: true }));
  },

  resetProgress() {
    setState((s) => ({ ...DEFAULT_STATE, bookmarks: s.bookmarks, settings: s.settings, onboarded: true }));
    notify({ type: "reset" });
  },

  // ---- used by the account sync (no events: these come from the server) ----

  /** Take the merged progress from the account. */
  applySynced(progress: Pick<AppState, "bookmarks" | "readIds" | "streak" | "today">) {
    setState((s) => ({ ...s, ...progress }));
  },

  /** Settings saved in the account (another device may have changed them). */
  applySyncedSettings(settings: Settings) {
    setState((s) => ({ ...s, settings }));
  },

  /** Signing out: this account's progress leaves the phone (shared phones stay private). */
  forgetProgress() {
    setState((s) => ({ ...DEFAULT_STATE, settings: s.settings, onboarded: s.onboarded }));
  },
};
