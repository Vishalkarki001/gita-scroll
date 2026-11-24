"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bookmark, Info, Loader2, Share2, Square, Volume2 } from "lucide-react";
import type { Shlok } from "@/types/gita";
import { actions, useAppState } from "@/lib/store";
import { isSpeechSupported, speakShlok, stopSpeaking } from "@/lib/speech";
import { shareShlokImage } from "@/lib/share-card";
import { shlokPath } from "@/lib/paths";

interface Props {
  shlok: Shlok;
  speakerName: string;
  /** Card is the one on screen. Audio stops when it scrolls away. */
  active?: boolean;
  layout?: "rail" | "row";
  showDetailsLink?: boolean;
}

function ActionButton({
  label,
  onClick,
  pressed,
  children,
  layout,
}: {
  label: string;
  onClick: () => void;
  pressed?: boolean;
  children: React.ReactNode;
  layout: "rail" | "row";
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={pressed}
      className={`flex flex-col items-center gap-1 text-[11px] font-medium text-cream/80 active:scale-90 transition-transform ${
        layout === "row" ? "min-w-16" : ""
      }`}
    >
      <span className="grid size-12 place-items-center rounded-full bg-white/8 backdrop-blur-md ring-1 ring-white/10">
        {children}
      </span>
      {label}
    </button>
  );
}

export function ShlokActions({ shlok, speakerName, active = true, layout = "rail", showDetailsLink = true }: Props) {
  const { bookmarks, settings } = useAppState();
  const saved = bookmarks.includes(shlok.id);
  const [playing, setPlaying] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!active && playing) {
      stopSpeaking();
    }
  }, [active, playing]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  async function onListen() {
    if (!isSpeechSupported()) {
      setToast("Is browser mein audio support nahi hai");
      return;
    }
    if (playing) {
      stopSpeaking();
      setPlaying(false);
      return;
    }
    setPlaying(true);
    await speakShlok({ sanskrit: shlok.sanskrit, meaning: settings.speakMeaning ? shlok.meaning : undefined });
    setPlaying(false);
  }

  async function onShare() {
    if (sharing) return;
    setSharing(true);
    try {
      const result = await shareShlokImage(shlok, speakerName, `${window.location.origin}${shlokPath(shlok)}`);
      if (result === "downloaded") setToast("Image download ho gayi — status pe lagao!");
      if (result === "shared") setToast("Share ho gaya 🙏");
    } catch {
      setToast("Image nahi ban paayi, dobara try karo");
    } finally {
      setSharing(false);
    }
  }

  function onSave() {
    actions.toggleBookmark(shlok.id);
    setToast(saved ? "Saved se hata diya" : "Saved mein add ho gaya");
  }

  return (
    <div className={`relative ${layout === "rail" ? "flex flex-col gap-4" : "flex justify-center gap-6"}`}>
      <ActionButton label={saved ? "Saved" : "Save"} onClick={onSave} pressed={saved} layout={layout}>
        <Bookmark
          key={String(saved)}
          size={22}
          className={saved ? "pop fill-saffron text-saffron" : ""}
          aria-hidden
        />
      </ActionButton>
      <ActionButton label={playing ? "Stop" : "Suno"} onClick={onListen} pressed={playing} layout={layout}>
        {playing ? <Square size={18} className="fill-cream" aria-hidden /> : <Volume2 size={22} aria-hidden />}
      </ActionButton>
      <ActionButton label="Share" onClick={onShare} layout={layout}>
        {sharing ? <Loader2 size={22} className="animate-spin" aria-hidden /> : <Share2 size={22} aria-hidden />}
      </ActionButton>
      {showDetailsLink && (
        <Link
          href={shlokPath(shlok)}
          aria-label="Poora matlab"
          className="flex flex-col items-center gap-1 text-[11px] font-medium text-cream/80"
        >
          <span className="grid size-12 place-items-center rounded-full bg-white/8 backdrop-blur-md ring-1 ring-white/10">
            <Info size={22} aria-hidden />
          </span>
          Detail
        </Link>
      )}

      {toast && (
        <p
          role="status"
          className={`pointer-events-none absolute z-20 w-max max-w-64 rounded-full bg-cream px-4 py-2 text-xs font-medium text-night shadow-lg ${
            layout === "rail" ? "right-full top-1/2 mr-3 -translate-y-1/2" : "bottom-full left-1/2 mb-3 -translate-x-1/2"
          }`}
        >
          {toast}
        </p>
      )}
    </div>
  );
}
