"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpenText, Bookmark, Loader2, Share2, Square, Volume2 } from "lucide-react";
import type { Shlok } from "@/types/gita";
import { actions, useAppState } from "@/lib/store";
import { isSpeechSupported, speakShlok, stopSpeaking } from "@/lib/speech";
import { shareShlokImage } from "@/lib/share-card";
import { gitaVersePath, shlokPath } from "@/lib/paths";
import { fmt, LANG_META } from "@/i18n/config";
import { useI18n } from "@/i18n/client";

interface Props {
  shlok: Shlok;
  speakerName: string;
  /** Card is the one on screen. Audio stops when it scrolls away. */
  active?: boolean;
  layout?: "rail" | "row";
  showDetailsLink?: boolean;
}

const circle =
  "grid size-11 place-items-center rounded-full border border-line bg-surface/85 text-ink shadow-[0_1px_0_var(--line)] backdrop-blur-sm transition-colors group-hover:border-accent/50";

function ActionButton({
  label,
  onClick,
  pressed,
  children,
}: {
  label: string;
  onClick: () => void;
  pressed?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={pressed}
      className="group flex w-14 flex-col items-center gap-1 text-[11px] font-medium text-muted transition-transform active:scale-90"
    >
      <span className={circle}>{children}</span>
      {label}
    </button>
  );
}

export function ShlokActions({ shlok, speakerName, active = true, layout = "rail", showDetailsLink = true }: Props) {
  const { bookmarks, settings } = useAppState();
  const { lang, t } = useI18n();
  const saved = bookmarks.includes(shlok.id);
  const [playing, setPlaying] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!active && playing) stopSpeaking();
  }, [active, playing]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  async function onListen() {
    if (!isSpeechSupported()) {
      setToast(t.actions.noAudio);
      return;
    }
    if (playing) {
      stopSpeaking();
      setPlaying(false);
      return;
    }
    setPlaying(true);
    await speakShlok({ sanskrit: shlok.sanskrit, meaning: settings.speakMeaning ? shlok.meaning : undefined, meaningLang: LANG_META[lang].speechLang });
    setPlaying(false);
  }

  async function onShare() {
    if (sharing) return;
    setSharing(true);
    try {
      const labels = {
        header: fmt(t.actions.cardHeader, { c: shlok.chapter, v: shlok.verse, speaker: speakerName }),
        footer: t.actions.cardFooter,
      };
      const result = await shareShlokImage(shlok, labels, `${window.location.origin}${gitaVersePath(shlok, lang)}`);
      if (result === "downloaded") setToast(t.actions.imageSaved);
      if (result === "shared") setToast(t.actions.shared);
    } catch {
      setToast(t.actions.shareFailed);
    } finally {
      setSharing(false);
    }
  }

  function onSave() {
    actions.toggleBookmark(shlok.id);
    setToast(saved ? t.actions.removed : t.actions.added);
  }

  return (
    <div className={`relative ${layout === "rail" ? "flex flex-col gap-3.5" : "flex justify-center gap-5"}`}>
      <ActionButton label={saved ? t.actions.saved : t.actions.save} onClick={onSave} pressed={saved}>
        <Bookmark key={String(saved)} size={19} strokeWidth={1.8} className={saved ? "pop fill-accent text-accent" : ""} aria-hidden />
      </ActionButton>
      <ActionButton label={playing ? t.actions.stop : t.actions.listen} onClick={onListen} pressed={playing}>
        {playing ? <Square size={15} className="fill-accent text-accent" aria-hidden /> : <Volume2 size={19} strokeWidth={1.8} aria-hidden />}
      </ActionButton>
      <ActionButton label={t.actions.share} onClick={onShare}>
        {sharing ? <Loader2 size={19} className="animate-spin" aria-hidden /> : <Share2 size={19} strokeWidth={1.8} aria-hidden />}
      </ActionButton>
      {showDetailsLink && (
        <Link href={shlokPath(shlok, lang)} aria-label={t.actions.pageAria} className="group flex w-14 flex-col items-center gap-1 text-[11px] font-medium text-muted">
          <span className={circle}>
            <BookOpenText size={19} strokeWidth={1.8} aria-hidden />
          </span>
          {t.actions.page}
        </Link>
      )}

      {toast && (
        <p
          role="status"
          className={`fade-up pointer-events-none absolute z-20 w-max max-w-60 rounded-md bg-ink px-3.5 py-2 text-xs font-medium text-surface shadow-lg ${
            layout === "rail" ? "top-1/2 right-full mr-3 -translate-y-1/2" : "bottom-full left-1/2 mb-3 -translate-x-1/2"
          }`}
        >
          {toast}
        </p>
      )}
    </div>
  );
}
