"use client";

import type { Route } from "next";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronUp } from "lucide-react";
import type { Shlok } from "@/types/gita";
import { actions, useAppState, useHydrated } from "@/lib/store";
import { Diya, Ornament } from "@/components/ui/Brand";
import { ShlokCard } from "./ShlokCard";
import { FeedHeader } from "./FeedHeader";

/** A card must stay on screen this long to count as "read" (streak + daily goal). */
const READ_AFTER_MS = 1500;
/** Only cards this close to the active one are fully rendered (keeps 700+ verses fast). */
const RENDER_WINDOW = 3;

interface Props {
  shloks: Shlok[];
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

export function ShlokFeed({ shloks, feedKey, title, subtitle, backHref, brand, resume = true }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const restoredRef = useRef(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const { settings, positions, onboarded } = useAppState();
  const hydrated = useHydrated();

  // Restore position once the stored state is available.
  useEffect(() => {
    if (!hydrated || restoredRef.current) return;
    restoredRef.current = true;
    if (!resume) return;
    const savedId = positions[feedKey];
    const idx = savedId ? shloks.findIndex((s) => s.id === savedId) : -1;
    const el = containerRef.current;
    if (idx > 0 && el) el.scrollTo({ top: idx * el.clientHeight, behavior: "instant" });
  }, [hydrated, resume, positions, feedKey, shloks]);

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
  }, [shloks.length]);

  // Save position + count as read after a short dwell; first swipe ends onboarding.
  const active = shloks[activeIndex];
  useEffect(() => {
    if (!active || !restoredRef.current) return;
    if (resume) actions.savePosition(feedKey, active.id);
    if (activeIndex > 0) actions.markOnboarded();
    const t = setTimeout(() => actions.markRead(active.id), READ_AFTER_MS);
    return () => clearTimeout(t);
  }, [active, activeIndex, feedKey, resume]);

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

  const showHint = hydrated && !onboarded && activeIndex === 0 && shloks.length > 1;

  return (
    <div className="relative h-full">
      <FeedHeader
        title={title}
        subtitle={subtitle}
        backHref={backHref}
        brand={brand}
        progress={shloks.length ? `${activeIndex + 1} / ${shloks.length}` : undefined}
      />

      <div ref={containerRef} className="feed" aria-label={`${title} feed`}>
        {shloks.map((s, i) => (
          <section key={s.id} data-index={i} className="feed-item">
            {Math.abs(i - activeIndex) <= RENDER_WINDOW ? (
              <ShlokCard shlok={s} active={i === activeIndex} settings={settings} />
            ) : (
              <div className="h-full" aria-hidden />
            )}
          </section>
        ))}

        <section className="feed-item flex flex-col items-center justify-center px-10 text-center">
          <Diya size={56} />
          <h2 className="mt-5 font-display text-3xl">Shabaash</h2>
          <Ornament className="my-4 text-accent/70" />
          <p className="max-w-xs text-muted">Yeh feed poori ho gayi. Kal phir aana, diya jalta rehna chahiye.</p>
          <div className="mt-7 flex gap-3">
            <Link href="/mood" className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent">
              Mood se padho
            </Link>
            <Link href="/chapters" className="rounded-full border border-line bg-surface px-5 py-2.5 text-sm font-semibold">
              Adhyay dekho
            </Link>
          </div>
        </section>
      </div>

      {showHint && (
        <div className="pointer-events-none absolute inset-x-0 bottom-36 z-10 flex flex-col items-center text-ink" aria-hidden>
          <ChevronUp className="nudge" size={26} />
          <p className="rounded-full bg-ink px-4 py-1.5 text-xs font-semibold text-surface">Agle shlok ke liye upar swipe karo</p>
        </div>
      )}
    </div>
  );
}
