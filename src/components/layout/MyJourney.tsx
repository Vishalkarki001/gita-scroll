"use client";

import Link from "next/link";
import { ArrowRight, Bookmark, ChevronRight, MessageCircleQuestion, Monitor, Moon, Sun } from "lucide-react";
import type { Shlok } from "@/types/gita";
import { actions, DAILY_GOAL, useAppState, useHydrated, useToday } from "@/lib/store";
import { activeStreak, dayNumber, lastSevenDays } from "@/lib/streak";
import { shlokPath } from "@/lib/paths";
import { toDeva } from "@/lib/devanagari";
import { setThemePref, useThemePref, type ThemePref } from "@/lib/theme";
import { Diya, Frame } from "@/components/ui/Brand";
import { InstallCard } from "@/components/pwa/InstallCard";

const WEEKDAY = ["Ra", "So", "Ma", "Bu", "Gu", "Shu", "Sha"];

function Toggle({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 py-3.5">
      <span>
        <span className="block font-medium">{label}</span>
        {hint && <span className="block text-sm text-muted">{hint}</span>}
      </span>
      <input type="checkbox" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span
        aria-hidden
        className="relative h-7 w-12 shrink-0 rounded-full border border-line bg-surface-2 transition peer-checked:border-accent peer-checked:bg-accent peer-focus-visible:ring-2 peer-focus-visible:ring-accent/50 after:absolute after:top-[3px] after:left-[3px] after:size-5 after:rounded-full after:bg-surface after:shadow after:transition peer-checked:after:translate-x-5"
      />
    </label>
  );
}

const THEMES: { value: ThemePref; label: string; icon: typeof Sun }[] = [
  { value: "light", label: "Kaagaz", icon: Sun },
  { value: "dark", label: "Raat", icon: Moon },
  { value: "system", label: "Phone jaisa", icon: Monitor },
];

function ThemePicker() {
  const pref = useThemePref();
  return (
    <div className="py-3.5">
      <p className="font-medium">Theme</p>
      <div role="radiogroup" aria-label="Theme" className="mt-2.5 grid grid-cols-3 gap-1 rounded-full border border-line bg-surface-2 p-1">
        {THEMES.map(({ value, label, icon: Icon }) => {
          const on = pref === value;
          return (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => setThemePref(value)}
              className={`flex items-center justify-center gap-1.5 rounded-full py-2 text-sm font-semibold transition ${
                on ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink"
              }`}
            >
              <Icon size={15} aria-hidden /> {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function MyJourney({ all }: { all: Shlok[] }) {
  const state = useAppState();
  const hydrated = useHydrated();
  const today = useToday();

  const streak = today ? activeStreak(state.streak, today) : 0;
  const week = today ? lastSevenDays(state.streak, today) : [];
  const todayCount = today && state.today.day === today ? state.today.ids.length : 0;
  const daily = today ? all[dayNumber(today) % all.length] : undefined;
  const readCount = hydrated ? state.readIds.length : 0;

  return (
    <div className="space-y-8 px-5 pt-5 pb-12">
      {/* Aaj ka shlok */}
      <Link href={daily ? shlokPath(daily) : "/"} className="group relative block rounded-sm bg-surface px-6 py-7 shadow-[0_1px_0_var(--line)]">
        <Frame inset={6} />
        <p className="eyebrow relative text-accent">Aaj ka shlok {daily && <span className="font-sanskrit tracking-normal normal-case">· {toDeva(daily.id)}</span>}</p>
        <p lang="sa" className="font-sanskrit relative mt-3 min-h-8 text-[1.05rem] leading-relaxed text-ink/80">
          {daily?.sanskrit[0]}
        </p>
        <p className="relative mt-2 min-h-16 font-display text-[1.45rem] leading-tight">{daily?.lesson}</p>
        <p className="relative mt-4 flex items-center gap-1 text-sm font-semibold text-accent">
          Padho <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" aria-hidden />
        </p>
      </Link>

      {/* Streak */}
      <section aria-labelledby="streak-h">
        <div className="flex items-end justify-between">
          <div>
            <h2 id="streak-h" className="eyebrow">
              Diya jalta rahe
            </h2>
            <p className="mt-1 font-display text-4xl leading-none">
              {streak} <span className="text-xl text-muted">din</span>
            </p>
          </div>
          <p className="text-right text-sm text-muted">
            Best: <span className="font-semibold text-ink">{hydrated ? state.streak.best : 0}</span> din
          </p>
        </div>
        <ol className="mt-4 grid grid-cols-7 gap-1.5" aria-label="Pichhle 7 din">
          {(week.length ? week : Array.from({ length: 7 }, (_, i) => ({ day: String(i), lit: false }))).map((d, i) => {
            const label = week.length ? WEEKDAY[new Date(`${d.day}T12:00:00`).getDay()] : "";
            return (
              <li key={d.day} className="flex flex-col items-center gap-1">
                <span className={`grid size-10 place-items-center rounded-full border ${d.lit ? "border-accent/40 bg-accent-soft" : "border-line bg-surface"}`}>
                  <Diya size={20} lit={d.lit} />
                </span>
                <span className={`text-[11px] ${i === 6 ? "font-bold text-ink" : "text-faint"}`}>{i === 6 ? "Aaj" : label}</span>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Daily goal: 5 diyas */}
      <section className="rounded-xl border border-line bg-surface p-5">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-xl">Aaj ke {DAILY_GOAL} diye</h2>
          <p className="text-sm tabular-nums text-muted">
            {Math.min(todayCount, DAILY_GOAL)}/{DAILY_GOAL}
          </p>
        </div>
        <div className="mt-3 flex justify-between" aria-hidden>
          {Array.from({ length: DAILY_GOAL }, (_, i) => (
            <Diya key={i} size={34} lit={i < todayCount} />
          ))}
        </div>
        <p className="mt-3 text-sm text-muted">
          {todayCount >= DAILY_GOAL ? "Aaj ke paanchon diye jal gaye. Shabaash." : "Har shlok padhne pe ek diya jalta hai — bas 2 minute."}
        </p>
      </section>

      {/* Numbers + shortcuts */}
      <section className="grid grid-cols-2 border-y border-line">
        <div className="py-4 pr-4">
          <p className="font-display text-3xl leading-none">{readCount}</p>
          <p className="mt-1 text-sm text-muted">/{all.length} shlok padhe</p>
        </div>
        <div className="border-l border-line py-4 pl-4">
          <p className="font-display text-3xl leading-none">{hydrated ? state.bookmarks.length : 0}</p>
          <p className="mt-1 text-sm text-muted">shlok saved</p>
        </div>
      </section>

      <nav className="-mt-4 divide-y divide-line" aria-label="Shortcuts">
        {[
          { href: "/saved" as const, icon: Bookmark, label: "Saved shlok", hint: "Jo dil ko chhoo gaye" },
          { href: "/ask" as const, icon: MessageCircleQuestion, label: "Gita se poochho", hint: "Apni baat likho, shlok pao" },
        ].map(({ href, icon: Icon, label, hint }) => (
          <Link key={href} href={href} className="group flex items-center gap-3 py-3.5">
            <Icon size={20} className="text-accent" aria-hidden />
            <span className="flex-1">
              <span className="block font-medium group-hover:text-accent">{label}</span>
              <span className="block text-sm text-muted">{hint}</span>
            </span>
            <ChevronRight size={18} className="text-faint" aria-hidden />
          </Link>
        ))}
      </nav>

      <InstallCard />

      {/* Settings */}
      <section aria-labelledby="settings-h">
        <h2 id="settings-h" className="eyebrow">
          Settings
        </h2>
        <div className="mt-1 divide-y divide-line">
          <ThemePicker />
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
          <Toggle label="Bada text" checked={state.settings.textSize === "lg"} onChange={(v) => actions.updateSettings({ textSize: v ? "lg" : "md" })} />
        </div>
      </section>

      <section className="space-y-3 border-t border-line pt-6 text-sm leading-relaxed text-muted">
        <p>
          Sanskrit mool path public domain hai. Hinglish matlab aur lessons Gita Scroll ne khud likhe hain, taaki aaj ke young log
          aasaani se samajh sakein. Gehri samajh ke liye kisi guru ya praamanik bhashya ko zaroor padhein.
        </p>
        <button
          type="button"
          className="font-medium text-ink underline decoration-line underline-offset-4 hover:decoration-accent"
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
