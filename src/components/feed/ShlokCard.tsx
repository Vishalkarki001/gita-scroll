"use client";

import { memo, useCallback, useState } from "react";
import { ChevronUp } from "lucide-react";
import type { Shlok } from "@/types/gita";
import { SPEAKER_NAMES } from "@/lib/speakers";
import type { Settings } from "@/lib/store";
import { ShlokText } from "@/components/shlok/ShlokText";
import { ShlokActions } from "@/components/shlok/ShlokActions";
import { MeaningSheet } from "@/components/shlok/MeaningSheet";

const GLOWS = ["#f5a524", "#ef6f6c", "#a78bfa", "#2dd4bf", "#f472b6", "#fbbf24"];

interface Props {
  shlok: Shlok;
  index: number;
  active: boolean;
  settings: Settings;
}

function ShlokCardImpl({ shlok, index, active, settings }: Props) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const speakerName = SPEAKER_NAMES[shlok.speaker];

  return (
    <article
      className="card-glow flex h-full flex-col px-6 pt-safe"
      style={{ "--glow": GLOWS[index % GLOWS.length] } as React.CSSProperties}
      aria-label={`Bhagavad Gita ${shlok.id}`}
    >
      {/* Spacer for the overlay header */}
      <div className="h-16 shrink-0" />

      <div className="flex min-h-0 flex-1 flex-col justify-center pr-14">
        <p className="mb-5 flex items-center justify-center gap-2 text-xs font-medium text-cream/60">
          <span className="rounded-full bg-white/8 px-3 py-1 ring-1 ring-white/10">
            {shlok.chapter}.{shlok.verse}
          </span>
          <span>{speakerName}</span>
          {shlok.highlight && <span className="text-saffron">★ Famous</span>}
        </p>

        <ShlokText shlok={shlok} showTransliteration={settings.showTransliteration} size={settings.textSize} />

        <div className="mx-auto my-6 flex items-center gap-2" aria-hidden>
          <span className="h-px w-10 bg-saffron/50" />
          <span className="size-1.5 rounded-full bg-saffron" />
          <span className="h-px w-10 bg-saffron/50" />
        </div>

        <p
          className={`text-balance text-center font-semibold leading-snug ${
            settings.textSize === "lg" ? "text-2xl" : "text-xl"
          }`}
        >
          {shlok.lesson}
        </p>
      </div>

      <div className="absolute right-3 bottom-24">
        <ShlokActions shlok={shlok} speakerName={speakerName} active={active} />
      </div>

      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mx-auto mb-6 flex shrink-0 items-center gap-1.5 rounded-full bg-white/8 px-5 py-2.5 text-sm font-medium ring-1 ring-white/10 backdrop-blur-md active:scale-95 transition-transform"
      >
        <ChevronUp size={16} aria-hidden />
        Matlab padho
      </button>

      {open && <MeaningSheet shlok={shlok} speakerName={speakerName} onClose={close} />}
    </article>
  );
}

export const ShlokCard = memo(ShlokCardImpl);
