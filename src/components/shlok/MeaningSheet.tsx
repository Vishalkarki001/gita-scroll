"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import type { Shlok } from "@/types/gita";
import { shlokPath } from "@/lib/paths";

interface Props {
  shlok: Shlok;
  speakerName: string;
  onClose: () => void;
}

/** Bottom sheet with the full Hinglish meaning — opens over the reel without leaving the feed. */
export function MeaningSheet({ shlok, speakerName, onClose }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 mx-auto flex max-w-md items-end" role="dialog" aria-modal="true" aria-labelledby={`meaning-${shlok.id}`}>
      <button type="button" aria-label="Band karo" className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="sheet-enter pb-safe relative max-h-[80dvh] w-full overflow-y-auto rounded-t-3xl bg-night-2 p-6 ring-1 ring-white/10">
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/20" />
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-widest text-saffron uppercase">
              Adhyay {shlok.chapter} · Shlok {shlok.verse}
            </p>
            <h2 id={`meaning-${shlok.id}`} className="mt-1 text-lg font-semibold">
              {speakerName} kehte hain
            </h2>
          </div>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Band karo" className="rounded-full p-2 text-cream/70 hover:bg-white/10">
            <X size={20} aria-hidden />
          </button>
        </div>

        <p className="mt-4 text-[0.95rem] leading-relaxed text-cream/90">{shlok.meaning}</p>

        <div className="mt-5 rounded-2xl bg-saffron/10 p-4 ring-1 ring-saffron/25">
          <p className="text-xs font-semibold tracking-wider text-saffron uppercase">Aaj ki life mein</p>
          <p className="mt-1 font-medium">{shlok.lesson}</p>
        </div>

        <p lang="sa-Latn" className="mt-5 text-sm leading-relaxed text-cream/55 italic">
          {shlok.transliteration.join(" / ")}
        </p>

        <Link href={shlokPath(shlok)} className="mt-6 block text-center text-sm font-medium text-saffron underline-offset-4 hover:underline">
          Is shlok ka page kholo →
        </Link>
      </div>
    </div>
  );
}
