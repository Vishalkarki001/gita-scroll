"use client";

import type { Route } from "next";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Shlok } from "@/types/gita";
import { actions, useAppState, useHydrated } from "@/lib/store";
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
  /** Remember and restore the last viewed card. */
  resume?: boolean;
}

export function ShlokFeed({ shloks, feedKey, title, subtitle, backHref, resume = true }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const restoredRef = useRef(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const { settings, positions } = useAppState();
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

  // Save position + count as read after a short dwell.
  const active = shloks[activeIndex];
  useEffect(() => {
    if (!active || !restoredRef.current) return;
    if (resume) actions.savePosition(feedKey, active.id);
    const t = setTimeout(() => actions.markRead(active.id), READ_AFTER_MS);
    return () => clearTimeout(t);
  }, [active, feedKey, resume]);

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

  return (
    <div className="relative h-full">
      <FeedHeader
        title={title}
        subtitle={subtitle}
        backHref={backHref}
        progress={shloks.length ? `${activeIndex + 1}/${shloks.length}` : undefined}
      />

      <div ref={containerRef} className="feed" aria-label={`${title} feed`}>
        {shloks.map((s, i) => (
          <section key={s.id} data-index={i} className="feed-item">
            {Math.abs(i - activeIndex) <= RENDER_WINDOW ? (
              <ShlokCard shlok={s} index={i} active={i === activeIndex} settings={settings} />
            ) : (
              <div className="card-glow h-full" aria-hidden />
            )}
          </section>
        ))}

        <section className="feed-item card-glow flex flex-col items-center justify-center gap-4 px-8 text-center">
          <p className="text-5xl" aria-hidden>
            🙏
          </p>
          <h2 className="text-2xl font-semibold">Shabaash!</h2>
          <p className="text-cream/70">Yeh feed poori ho gayi. Kal phir aana — streak mat todna 🔥</p>
          <div className="mt-2 flex gap-3">
            <Link href="/mood" className="rounded-full bg-saffron px-5 py-2.5 text-sm font-semibold text-night">
              Mood se padho
            </Link>
            <Link href="/chapters" className="rounded-full bg-white/10 px-5 py-2.5 text-sm font-semibold ring-1 ring-white/15">
              Adhyay dekho
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
