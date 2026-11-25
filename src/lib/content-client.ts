"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import type { Shlok } from "@/types/gita";
import type { Lang } from "@/i18n/config";

/**
 * Browser-side shlok cache, per language. Pages ship only shlok ids (plus the first few cards);
 * the rest is fetched per adhyay from the static /content/[lang]/[chapter] files when needed.
 */

const byId = new Map<string, Shlok>(); // key: "en:2.47"
const loaded = new Set<string>(); // key: "en:2"
const inflight = new Map<string, Promise<void>>();
const listeners = new Set<() => void>();
let version = 0;

function emit() {
  version++;
  for (const l of listeners) l();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** "2.47" → 2 */
export function chapterOfId(id: string): number {
  return Number(id.split(".")[0]);
}

/** Fetches one adhyay once per language; concurrent callers share the request. Rejects when offline and not cached. */
export function loadChapter(chapter: number, lang: Lang): Promise<void> {
  const key = `${lang}:${chapter}`;
  if (loaded.has(key)) return Promise.resolve();
  let pending = inflight.get(key);
  if (!pending) {
    pending = fetch(`/content/${lang}/${chapter}`)
      .then((res) => {
        if (!res.ok) throw new Error(`content ${key}: ${res.status}`);
        return res.json() as Promise<Shlok[]>;
      })
      .then((list) => {
        for (const s of list) byId.set(`${lang}:${s.id}`, s);
        loaded.add(key);
        emit();
      })
      .finally(() => inflight.delete(key));
    inflight.set(key, pending);
  }
  return pending;
}

/** Loads the chapters for these ids. Resolves to false if any of them failed (e.g. offline). */
export async function loadShlokIds(ids: readonly string[], lang: Lang): Promise<boolean> {
  const chapters = [...new Set(ids.map(chapterOfId))].filter((n) => n >= 1 && n <= 18 && !loaded.has(`${lang}:${n}`));
  const results = await Promise.allSettled(chapters.map((n) => loadChapter(n, lang)));
  return results.every((r) => r.status === "fulfilled");
}

/** Every shlok loaded so far in `lang`, in Gita order. */
export function getLoadedShloks(lang: Lang): Shlok[] {
  const prefix = `${lang}:`;
  return [...byId.entries()]
    .filter(([k]) => k.startsWith(prefix))
    .map(([, s]) => s)
    .sort((a, b) => a.chapter - b.chapter || a.verse - b.verse);
}

/** Re-renders whenever new content arrives. */
export function useContentVersion(): number {
  return useSyncExternalStore(
    subscribe,
    () => version,
    () => 0,
  );
}

/**
 * Lookup id → shlok, from the server-provided `initial` shloks first, then the loaded cache.
 * The returned function changes identity whenever new content arrives.
 */
export function useShlokLookup(lang: Lang, initial?: readonly Shlok[]): (id: string) => Shlok | undefined {
  const v = useContentVersion();
  const initialMap = useMemo(() => new Map((initial ?? []).map((s) => [s.id, s])), [initial]);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- `v` invalidates the lookup when the cache grows
  return useCallback((id: string) => initialMap.get(id) ?? byId.get(`${lang}:${id}`), [initialMap, lang, v]);
}
