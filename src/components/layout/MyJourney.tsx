"use client";

import Link from "next/link";
import { Bookmark, ChevronRight, MessageCircleHeart, Sparkles } from "lucide-react";
import type { Shlok } from "@/types/gita";
import { actions, DAILY_GOAL, useAppState, useHydrated, useToday } from "@/lib/store";
import { activeStreak, dayNumber } from "@/lib/streak";
import { shlokPath } from "@/lib/paths";

function Stat({ value, label }: { value: string | number; label: string }) {
  return (
    <div className="rounded-2xl bg-night-2 p-4 text-center ring-1 ring-white/10">
      <p className="text-2xl font-bold tabular-nums">{value}</p>
      <p className="mt-1 text-xs text-cream/55">{label}</p>
    </div>
  );
}

function Toggle({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 py-3">
      <span>
        <span className="block text-sm font-medium">{label}</span>
        {hint && <span className="block text-xs text-cream/50">{hint}</span>}
      </span>
      <input type="checkbox" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span
        aria-hidden
        className="relative h-7 w-12 shrink-0 rounded-full bg-white/15 transition peer-checked:bg-saffron peer-focus-visible:ring-2 peer-focus-visible:ring-saffron after:absolute after:top-1 after:left-1 after:size-5 after:rounded-full after:bg-cream after:transition peer-checked:after:translate-x-5"
      />
    </label>
  );
}

export function MyJourney({ all }: { all: Shlok[] }) {
  const state = useAppState();
  const hydrated = useHydrated();
  const today = useToday();

  const streak = today ? activeStreak(state.streak, today) : 0;
  const todayCount = today && state.today.day === today ? state.today.ids.length : 0;
  const goalPct = Math.min(100, Math.round((todayCount / DAILY_GOAL) * 100));
  const daily = today ? all[dayNumber(today) % all.length] : undefined;

  return (
    <div className="space-y-6 px-4 pb-10">
      {/* Aaj ka shlok */}
      <Link
        href={daily ? shlokPath(daily) : "/"}
        className="card-glow block rounded-3xl p-5 ring-1 ring-saffron/30"
        aria-label="Aaj ka shlok kholo"
      >
        <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-saffron uppercase">
          <Sparkles size={14} aria-hidden /> Aaj ka shlok {daily && `· ${daily.id}`}
        </p>
        <p className="mt-2 min-h-14 text-lg font-semibold leading-snug">{daily?.lesson ?? " "}</p>
        <p className="mt-3 text-sm text-saffron">Padho →</p>
      </Link>

      {/* Quick links */}
      <div className="grid grid-cols-2 gap-3">
        <Link href="/saved" className="flex items-center gap-3 rounded-2xl bg-night-2 p-4 ring-1 ring-white/10 hover:ring-saffron/50">
          <Bookmark size={20} className="text-saffron" aria-hidden />
          <span className="flex-1">
            <span className="block text-sm font-semibold">Saved</span>
            <span className="block text-xs text-cream/50">{hydrated ? state.bookmarks.length : 0} shlok</span>
          </span>
          <ChevronRight size={16} className="text-cream/40" aria-hidden />
        </Link>
        <Link href="/ask" className="flex items-center gap-3 rounded-2xl bg-night-2 p-4 ring-1 ring-white/10 hover:ring-saffron/50">
          <MessageCircleHeart size={20} className="text-saffron" aria-hidden />
          <span className="flex-1">
            <span className="block text-sm font-semibold">Poochho</span>
            <span className="block text-xs text-cream/50">AI guide</span>
          </span>
          <ChevronRight size={16} className="text-cream/40" aria-hidden />
        </Link>
      </div>

      {/* Daily goal */}
      <section className="rounded-2xl bg-night-2 p-5 ring-1 ring-white/10">
        <div className="flex items-baseline justify-between">
          <h2 className="font-semibold">Aaj ka goal</h2>
          <p className="text-sm tabular-nums text-cream/60">
            {todayCount}/{DAILY_GOAL} shlok
          </p>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full bg-linear-to-r from-saffron-deep to-saffron transition-all" style={{ width: `${goalPct}%` }} />
        </div>
        <p className="mt-2 text-xs text-cream/55">
          {todayCount >= DAILY_GOAL ? "Goal poora! Aaj ke liye shabaash 🙏" : "Roz 5 shlok — bas 2 minute lagte hain."}
        </p>
      </section>

      <div className="grid grid-cols-3 gap-3">
        <Stat value={`🔥 ${streak}`} label="Din ki streak" />
        <Stat value={hydrated ? state.streak.best : 0} label="Best streak" />
        <Stat value={hydrated ? `${state.readIds.length}/${all.length}` : `0/${all.length}`} label="Shlok padhe" />
      </div>

      {/* Settings */}
      <section className="rounded-2xl bg-night-2 px-5 py-2 ring-1 ring-white/10">
        <h2 className="pt-3 font-semibold">Settings</h2>
        <div className="divide-y divide-white/10">
          <Toggle
            label="English lipi (transliteration)"
            hint="Sanskrit ke neeche Roman mein shlok"
            checked={state.settings.showTransliteration}
            onChange={(v) => actions.updateSettings({ showTransliteration: v })}
          />
          <Toggle
            label="Audio mein matlab bhi suno"
            hint="Shlok ke baad Hinglish meaning"
            checked={state.settings.speakMeaning}
            onChange={(v) => actions.updateSettings({ speakMeaning: v })}
          />
          <Toggle
            label="Bada text"
            checked={state.settings.textSize === "lg"}
            onChange={(v) => actions.updateSettings({ textSize: v ? "lg" : "md" })}
          />
        </div>
      </section>

      <section className="space-y-2 text-xs leading-relaxed text-cream/45">
        <p>
          Sanskrit mool path public domain hai. Hinglish matlab aur lessons Gita Scroll ne khud likhe hain, taaki aaj ke
          young log aasaani se samajh sakein. Gehri samajh ke liye kisi guru ya praamanik bhashya ko zaroor padhein.
        </p>
        <button
          type="button"
          className="text-cream/60 underline underline-offset-4"
          onClick={() => {
            if (confirm("Streak aur progress reset karni hai? Saved shlok rahenge.")) actions.resetProgress();
          }}
        >
          Progress reset karo
        </button>
      </section>
    </div>
  );
}
