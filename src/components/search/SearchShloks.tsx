"use client";

import { useDeferredValue, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Loader2, Search, X } from "lucide-react";
import { getLoadedShloks, loadChapter, useContentVersion } from "@/lib/content-client";
import { parseVerseRef, searchShloks } from "@/lib/search";
import { shlokPath } from "@/lib/paths";
import { num } from "@/lib/devanagari";
import { fmt } from "@/i18n/config";
import { useI18n } from "@/i18n/client";

type LoadState = "loading" | "ready" | "partial";

export function SearchShloks({ verseCounts }: { verseCounts: Record<number, number> }) {
  const [query, setQuery] = useState("");
  const deferred = useDeferredValue(query);
  const [load, setLoad] = useState<LoadState>("loading");
  const version = useContentVersion();
  const { lang, t } = useI18n();

  // Search needs the whole Gita in the browser: fetch all 18 adhyay files (cached after the first time).
  useEffect(() => {
    let cancelled = false;
    const chapters = Object.keys(verseCounts).map(Number);
    Promise.allSettled(chapters.map((n) => loadChapter(n, lang))).then((results) => {
      if (!cancelled) setLoad(results.every((r) => r.status === "fulfilled") ? "ready" : "partial");
    });
    return () => {
      cancelled = true;
    };
  }, [verseCounts, lang]);

  const ref = parseVerseRef(deferred, verseCounts);
  const results = useMemo(
    // `version` re-runs the search as adhyay files arrive.
    () => (version >= 0 && deferred.trim().length >= 2 ? searchShloks(getLoadedShloks(lang), deferred) : []),
    [deferred, version, lang],
  );

  return (
    <div className="px-5 pt-4 pb-12">
      <form role="search" onSubmit={(e) => e.preventDefault()} className="relative">
        <Search size={18} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-faint" aria-hidden />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoFocus
          enterKeyHint="search"
          aria-label={t.common.search}
          placeholder={t.search.placeholder}
          className="w-full rounded-full border border-line bg-surface py-3 pr-11 pl-11 text-[1.02rem] placeholder:text-faint focus:border-accent/60 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label={t.search.clear}
            className="absolute top-1/2 right-2 -translate-y-1/2 rounded-full p-2 text-muted hover:text-ink"
          >
            <X size={16} aria-hidden />
          </button>
        )}
      </form>

      {load !== "ready" && (
        <p className="mt-3 flex items-center gap-2 text-xs text-muted" role="status">
          {load === "loading" ? (
            <>
              <Loader2 size={13} className="animate-spin" aria-hidden /> {t.search.loadingAll}
            </>
          ) : (
            t.search.partial
          )}
        </p>
      )}

      {ref && (
        <Link
          href={shlokPath(ref, lang)}
          className="fade-up mt-5 flex items-center justify-between rounded-xl border border-accent/40 bg-accent-soft px-5 py-4"
        >
          <span>
            <span className="eyebrow block text-accent">{t.search.jump}</span>
            <span className="font-display text-2xl">{fmt(t.search.jumpLabel, { c: ref.chapter, v: ref.verse })}</span>
          </span>
          <ArrowRight size={20} className="text-accent" aria-hidden />
        </Link>
      )}

      {deferred.trim().length < 2 && (
        <section className="mt-7">
          <h2 className="eyebrow">{t.search.tryThese}</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {t.search.suggestions.map((s) => (
              <li key={s}>
                <button
                  type="button"
                  onClick={() => setQuery(s)}
                  className="rounded-full border border-line bg-surface px-3.5 py-1.5 text-sm hover:border-accent/50"
                >
                  {s}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {deferred.trim().length >= 2 && !ref && (
        <section className="mt-5" aria-live="polite">
          <p className="text-sm text-muted">
            {results.length === 0
              ? load === "loading"
                ? t.search.searching
                : t.search.none
              : fmt(t.search.found, { n: `${results.length}${results.length === 30 ? "+" : ""}` })}
          </p>
          <ol className="mt-2 divide-y divide-line border-y border-line">
            {results.map((s) => (
              <li key={s.id}>
                <Link href={shlokPath(s, lang)} className="group block py-4">
                  <span className="flex items-baseline gap-2">
                    <span lang="sa" className="font-sanskrit text-accent">
                      {num(lang, s.id)}
                    </span>
                    {s.highlight && <span className="text-xs text-gold">{t.common.famous}</span>}
                  </span>
                  <span className="mt-1 block font-display text-lg leading-snug group-hover:text-accent">{s.lesson}</span>
                  <span className="mt-1 line-clamp-2 block text-sm leading-snug text-muted">{s.meaning}</span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
