"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight, X } from "lucide-react";
import type { Shlok } from "@/types/gita";
import { shlokPath } from "@/lib/paths";
import { num } from "@/lib/devanagari";
import { ContinuationNote } from "./ContinuationNote";
import { fmt } from "@/i18n/config";
import { useI18n } from "@/i18n/client";

interface Props {
  shlok: Shlok;
  speakerName: string;
  onClose: () => void;
}

/** Bottom sheet with the full Hinglish meaning — opens over the reel without leaving the feed. */
export function MeaningSheet({ shlok, speakerName, onClose }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const { lang, t } = useI18n();

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 mx-auto flex max-w-md items-end" role="dialog" aria-modal="true" aria-labelledby={`meaning-${shlok.id}`}>
      <button type="button" aria-label={t.common.close} className="absolute inset-0 bg-ink/45" onClick={onClose} />
      <div className="sheet-enter paper pb-safe scroll-area relative max-h-[82dvh] w-full overflow-y-auto rounded-t-2xl border-t border-line px-6 pt-3 pb-6">
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-line" />
        <div className="relative flex items-start justify-between gap-4">
          <div>
            <p lang={lang === "hi" ? "hi" : undefined} className={lang === "hi" ? "font-sanskrit text-sm text-accent" : "text-sm font-semibold text-accent"}>
              {fmt(t.common.verseRef, { c: num(lang, shlok.chapter), v: num(lang, shlok.verse) })}
            </p>
            <h2 id={`meaning-${shlok.id}`} className="mt-1 font-display text-2xl leading-tight">
              {fmt(t.common.says, { name: speakerName })}
            </h2>
          </div>
          <button ref={closeRef} type="button" onClick={onClose} aria-label={t.common.close} className="-mr-2 rounded-full p-2 text-muted hover:bg-surface-2">
            <X size={20} aria-hidden />
          </button>
        </div>

        <ContinuationNote shlok={shlok} side="start" className="relative mt-4" />
        <p className="relative mt-4 text-[1.02rem] leading-relaxed text-ink">{shlok.meaning}</p>
        <ContinuationNote shlok={shlok} side="end" className="relative mt-2" />

        <div className="relative mt-5 border-l-2 border-accent pl-4">
          <p className="eyebrow">{t.common.lessonLabel}</p>
          <p className="mt-1 font-display text-xl leading-snug">{shlok.lesson}</p>
        </div>

        <p lang="sa-Latn" className="relative mt-5 text-sm leading-relaxed text-muted italic">
          {shlok.transliteration.join(" / ")}
        </p>

        <Link
          href={shlokPath(shlok, lang)}
          className="relative mt-6 flex items-center justify-center gap-1.5 border-t border-line pt-4 text-sm font-semibold text-accent"
        >
          {t.common.fullPage} <ArrowRight size={15} aria-hidden />
        </Link>
      </div>
    </div>
  );
}
