"use client";

import type { Route } from "next";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronUp, RotateCcw } from "lucide-react";
import type { Shlok } from "@/types/gita";
import { actions, useAppState, useHydrated } from "@/lib/store";
import { loadShlokIds, useShlokLookup } from "@/lib/content-client";
import { fmt } from "@/i18n/config";
import { useI18n } from "@/i18n/client";
import { Diya, Frame, Ornament } from "@/components/ui/Brand";
import { ShlokCard } from "./ShlokCard";
import { FeedHeader } from "./FeedHeader";

/** A card must stay on screen this long to count as "read" (streak + daily goal). */
const READ_AFTER_MS = 1500;
/** Only cards this close to the active one are fully rendered (keeps 700+ verses fast). */
const RENDER_WINDOW = 3;
/** Content is fetched a little further ahead than it is rendered, so swiping never waits. */
const LOAD_AHEAD = 6;

interface Props {
  /** Shlok ids in feed order, e.g. ["2.47", "18.66", …] */
  ids: readonly string[];
  /** The first few shloks, rendered on the server; the rest load per adhyay on demand. */
  initial?: readonly Shlok[];
  /** Used to remember the scroll position, e.g. "for-you", "mood:stress" */
  feedKey: string;
  title: string;
  subtitle?: string;
  backHref?: Route;
  /** Show the brand wordmark instead of the title (home feed). */
  brand?: boolean;
  /** Remember and restore the last viewed card. */
  resume?: boolean;
}

export function ShlokFeed({ ids, initial, feedKey, title, subtitle, backHref, brand, resume = true }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const restoredRef = useRef(false);
  /** Card we're scrolling back to after a reload; reading/position tracking waits for it. */
  const restoreTargetRef = useRef<number | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loadFailed, setLoadFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const { settings, positions, onboarded } = useAppState();
  const hydrated = useHydrated();
  const { lang, t, href } = useI18n();
  const getShlok = useShlokLookup(lang, initial);

  // Restore position once the stored state is available.
  useEffect(() => {
    if (!hydrated || restoredRef.current) return;
    restoredRef.current = true;
    if (!resume) return;
    const savedId = positions[feedKey];
    const idx = savedId ? ids.indexOf(savedId) : -1;
    const el = containerRef.current;
    if (idx > 0 && el) {
      restoreTargetRef.current = idx;
      el.scrollTo({ top: idx * el.clientHeight, behavior: "instant" });
    }
  }, [hydrated, resume, positions, feedKey, ids]);

  // Fetch the adhyay files for the cards around the active one.
  useEffect(() => {
    const near = ids.slice(Math.max(0, activeIndex - RENDER_WINDOW), activeIndex + LOAD_AHEAD + 1);
    let cancelled = false;
    loadShlokIds(near, lang).then((ok) => {
      if (!cancelled) setLoadFailed(!ok);
    });
    return () => {
      cancelled = true;
    };
  }, [ids, activeIndex, retry, lang]);

  // Track which card is on screen.
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActiveIndex(Number((e.target as HTMLElement).dataset.index));
        }
      },
      { root, threshold: 0.6 },
    );
    root.querySelectorAll("[data-index]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [ids.length]);

  // Save position + count as read after a short dwell; first swipe ends onboarding.
  const activeId = ids[activeIndex];
  const activeLoaded = activeId !== undefined && getShlok(activeId) !== undefined;
  useEffect(() => {
    // Runs again once hydrated (restoredRef is set by the effect above in the same pass), so the
    // first card on screen counts as read too.
    if (!hydrated || !activeId || !restoredRef.current) return;
    if (restoreTargetRef.current !== null) {
      if (activeIndex !== restoreTargetRef.current) return; // still scrolling back to the saved card
      restoreTargetRef.current = null;
    }
    if (resume) actions.savePosition(feedKey, activeId);
    if (activeIndex > 0) actions.markOnboarded();
    if (!activeLoaded) return;
    const t = setTimeout(() => actions.markRead(activeId), READ_AFTER_MS);
    return () => clearTimeout(t);
  }, [hydrated, activeId, activeLoaded, activeIndex, feedKey, resume]);

  // Keyboard: ↑/↓ or j/k on desktop.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (document.querySelector("[role=dialog]")) return;
      const tag = (e.target as HTMLElement).tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      const el = containerRef.current;
      if (!el) return;
      const dir = e.key === "ArrowDown" || e.key === "j" ? 1 : e.key === "ArrowUp" || e.key === "k" ? -1 : 0;
      if (!dir) return;
      e.preventDefault();
      el.scrollBy({ top: dir * el.clientHeight, behavior: "smooth" });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const showHint = hydrated && !onboarded && activeIndex === 0 && ids.length > 1;

  return (
    <div className="relative h-full">
      <FeedHeader
        title={title}
        subtitle={subtitle}
        backHref={backHref}
        brand={brand}
        progress={ids.length ? `${activeIndex + 1} / ${ids.length}` : undefined}
      />

      <div ref={containerRef} className="feed" aria-label={fmt(t.feed.aria, { title })}>
        {ids.map((id, i) => {
          const near = Math.abs(i - activeIndex) <= RENDER_WINDOW;
          const shlok = near ? getShlok(id) : undefined;
          return (
            <section key={id} data-index={i} className="feed-item">
              {shlok ? (
                <ShlokCard shlok={shlok} active={i === activeIndex} settings={settings} />
              ) : near ? (
                <CardPlaceholder failed={loadFailed} onRetry={() => setRetry((n) => n + 1)} />
              ) : (
                <div className="h-full" aria-hidden />
              )}
            </section>
          );
        })}

        <section className="feed-item flex flex-col items-center justify-center px-10 text-center">
          <Diya size={56} />
          <h2 className="mt-5 font-display text-3xl">{t.feed.endTitle}</h2>
          <Ornament className="my-4 text-accent/70" />
          <p className="max-w-xs text-muted">{t.feed.endText}</p>
          <div className="mt-7 flex gap-3">
            <Link href={href("/mood")} className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent">
              {t.feed.endMood}
            </Link>
            <Link href={href("/chapters")} className="rounded-full border border-line bg-surface px-5 py-2.5 text-sm font-semibold">
              {t.feed.endChapters}
            </Link>
          </div>
        </section>
      </div>

      {showHint && (
        <div className="pointer-events-none absolute inset-x-0 bottom-36 z-10 flex flex-col items-center text-ink" aria-hidden>
          <ChevronUp className="nudge" size={26} />
          <p className="rounded-full bg-ink px-4 py-1.5 text-xs font-semibold text-surface">{t.feed.swipeHint}</p>
        </div>
      )}
    </div>
  );
}

/** Shown for the moment a card's adhyay is still downloading — or when it can't (offline). */
function CardPlaceholder({ failed, onRetry }: { failed: boolean; onRetry: () => void }) {
  const { t } = useI18n();
  return (
    <div className="relative flex h-full flex-col items-center justify-center px-10 text-center" aria-busy={!failed}>
      <Frame inset={10} />
      {failed ? (
        <>
          <Diya size={44} lit={false} />
          <p className="mt-4 font-display text-xl">{t.feed.failTitle}</p>
          <p className="mt-1 text-sm text-muted">{t.feed.failText}</p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-5 flex items-center gap-1.5 rounded-full border border-line bg-surface px-4 py-2 text-sm font-semibold"
          >
            <RotateCcw size={14} aria-hidden /> {t.feed.retry}
          </button>
        </>
      ) : (
        <>
          <Diya size={44} />
          <p className="mt-4 text-sm text-muted">{t.feed.loading}</p>
        </>
      )}
    </div>
  );
}
