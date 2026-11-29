"use client";

import { memo, useCallback, useState } from "react";
import { ChevronUp } from "lucide-react";
import type { Shlok } from "@/types/gita";
import { speakerName as nameOf } from "@/lib/speakers";
import { fmt } from "@/i18n/config";
import { useI18n } from "@/i18n/client";
import { num } from "@/lib/devanagari";
import type { Settings } from "@/lib/store";
import { ShlokText } from "@/components/shlok/ShlokText";
import { ShlokActions } from "@/components/shlok/ShlokActions";
import { MeaningSheet } from "@/components/shlok/MeaningSheet";
import { Frame, Ornament } from "@/components/ui/Brand";

interface Props {
  shlok: Shlok;
  active: boolean;
  settings: Settings;
}

function ShlokCardImpl({ shlok, active, settings }: Props) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const { lang, t } = useI18n();
  const speakerName = nameOf(shlok.speaker, lang);

  return (
    <article className="relative flex h-full flex-col px-7 pt-safe" aria-label={`Bhagavad Gita ${shlok.id}`}>
      <Frame inset={10} />

      {/* Big faint verse number, like a page number on an old pothi */}
      <span
        aria-hidden
        className="pointer-events-none absolute -bottom-10 -left-3 font-sanskrit text-[9rem] leading-none text-ink/[0.05] select-none"
      >
        {num(lang, `${shlok.chapter}.${shlok.verse}`)}
      </span>

      <div className="h-16 shrink-0" />

      <div className="relative flex min-h-0 flex-1 flex-col justify-center">
        <div className="mb-6 text-center">
          <p lang={lang === "hi" ? "hi" : undefined} className={lang === "hi" ? "font-sanskrit text-[0.95rem] text-accent" : "text-sm font-semibold tracking-wide text-accent"}>
            {fmt(t.common.verseRef, { c: num(lang, shlok.chapter), v: num(lang, shlok.verse) })}
          </p>
          <p className="mt-0.5 text-xs tracking-wide text-muted">
            {fmt(t.common.uvacha, { name: speakerName })}
            {shlok.highlight && <span className="ml-2 text-gold">{t.common.famous}</span>}
          </p>
        </div>

        <ShlokText shlok={shlok} showTransliteration={settings.showTransliteration} size={settings.textSize} />

        <Ornament className="mx-auto my-6 text-accent/70" />

        <p className={`text-balance text-center font-display leading-[1.2] ${settings.textSize === "lg" ? "text-[1.85rem]" : "text-[1.6rem]"}`}>
          {shlok.lesson}
        </p>
      </div>

      <div className="relative z-10 shrink-0 pb-6">
        <ShlokActions shlok={shlok} speakerName={speakerName} active={active} layout="row" />
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="mx-auto mt-4 flex items-center gap-1 border-b border-accent/50 pb-0.5 text-sm font-semibold text-ink transition-colors hover:text-accent"
        >
          <ChevronUp size={16} aria-hidden />
          {t.common.readMeaning}
        </button>
      </div>

      {open && <MeaningSheet shlok={shlok} speakerName={speakerName} onClose={close} />}
    </article>
  );
}

export const ShlokCard = memo(ShlokCardImpl);
