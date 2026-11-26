"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Bookmark, ChevronRight, MessageCircleQuestion, Monitor, Moon, Search, Sun } from "lucide-react";
import type { DailyPick } from "@/lib/gita";
import { actions, DAILY_GOAL, useAppState, useHydrated, useToday } from "@/lib/store";
import { activeStreak, dayNumber, lastSevenDays } from "@/lib/streak";
import { shlokPath } from "@/lib/paths";
import { toDeva } from "@/lib/devanagari";
import { setThemePref, useThemePref, type ThemePref } from "@/lib/theme";
import { Diya, Frame } from "@/components/ui/Brand";
import { InstallCard } from "@/components/pwa/InstallCard";
import { AccountCard } from "@/components/account/AccountCard";
import { switchLanguage } from "./LanguageSwitcher";
import { fmt, LANGS, LANG_META } from "@/i18n/config";
import { useI18n } from "@/i18n/client";
import type { Dict } from "@/i18n/dictionaries";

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

const THEMES: { value: ThemePref; key: "themeLight" | "themeDark" | "themeSystem"; icon: typeof Sun }[] = [
  { value: "light", key: "themeLight", icon: Sun },
  { value: "dark", key: "themeDark", icon: Moon },
  { value: "system", key: "themeSystem", icon: Monitor },
];

const segment = (on: boolean) =>
  `flex items-center justify-center gap-1.5 rounded-full py-2 text-sm font-semibold transition ${on ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink"}`;

function ThemePicker({ t }: { t: Dict }) {
  const pref = useThemePref();
  return (
    <div className="py-3.5">
      <p className="font-medium">{t.me.theme}</p>
      <div role="radiogroup" aria-label={t.me.theme} className="mt-2.5 grid grid-cols-3 gap-1 rounded-full border border-line bg-surface-2 p-1">
        {THEMES.map(({ value, key, icon: Icon }) => {
          const label = t.me[key];
          const on = pref === value;
          return (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => setThemePref(value)}
              className={segment(on)}
            >
              <Icon size={15} aria-hidden /> {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Hinglish · English · हिन्दी — same as the switcher in the header. */
function LanguagePicker() {
  const { lang, t } = useI18n();
  const pathname = usePathname();
  return (
    <div className="py-3.5">
      <p className="font-medium">{t.common.language}</p>
      <div role="radiogroup" aria-label={t.common.language} className="mt-2.5 grid grid-cols-3 gap-1 rounded-full border border-line bg-surface-2 p-1">
        {LANGS.map((l) => (
          <button
            key={l}
            type="button"
            role="radio"
            aria-checked={l === lang}
            lang={LANG_META[l].htmlLang}
            onClick={() => l !== lang && switchLanguage(l, pathname)}
            className={segment(l === lang)}
          >
            {LANG_META[l].label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function MyJourney({ daily: pool, total }: { daily: DailyPick[]; total: number }) {
  const state = useAppState();
  const hydrated = useHydrated();
  const today = useToday();
  const { lang, t, href } = useI18n();

  const streak = today ? activeStreak(state.streak, today) : 0;
  const week = today ? lastSevenDays(state.streak, today) : [];
  const todayCount = today && state.today.day === today ? state.today.ids.length : 0;
  const daily = today && pool.length ? pool[dayNumber(today) % pool.length] : undefined;
  const readCount = hydrated ? state.readIds.length : 0;

  return (
    <div className="space-y-8 px-5 pt-5 pb-12">
      <AccountCard />

      {/* Aaj ka shlok */}
      <Link href={daily ? shlokPath(daily, lang) : href("/")} className="group relative block rounded-sm bg-surface px-6 py-7 shadow-[0_1px_0_var(--line)]">
        <Frame inset={6} />
        <p className="eyebrow relative text-accent">{t.me.daily} {daily && <span className="font-sanskrit tracking-normal normal-case">· {toDeva(daily.id)}</span>}</p>
        <p lang="sa" className="font-sanskrit relative mt-3 min-h-8 text-[1.05rem] leading-relaxed text-ink/80">
          {daily?.line}
        </p>
        <p className="relative mt-2 min-h-16 font-display text-[1.45rem] leading-tight">{daily?.lesson}</p>
        <p className="relative mt-4 flex items-center gap-1 text-sm font-semibold text-accent">
          {t.me.read} <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" aria-hidden />
        </p>
      </Link>

      {/* Streak */}
      <section aria-labelledby="streak-h">
        <div className="flex items-end justify-between">
          <div>
            <h2 id="streak-h" className="eyebrow">
              {t.me.streakHeading}
            </h2>
            <p className="mt-1 font-display text-4xl leading-none">
              {streak} <span className="text-xl text-muted">{t.me.days}</span>
            </p>
          </div>
          <p className="text-right text-sm text-muted">
            {t.me.best} <span className="font-semibold text-ink">{hydrated ? state.streak.best : 0}</span> {t.me.days}
          </p>
        </div>
        <ol className="mt-4 grid grid-cols-7 gap-1.5" aria-label={t.me.week}>
          {(week.length ? week : Array.from({ length: 7 }, (_, i) => ({ day: String(i), lit: false }))).map((d, i) => {
            const label = week.length ? t.me.weekdays[new Date(`${d.day}T12:00:00`).getDay()] : "";
            return (
              <li key={d.day} className="flex flex-col items-center gap-1">
                <span className={`grid size-10 place-items-center rounded-full border ${d.lit ? "border-accent/40 bg-accent-soft" : "border-line bg-surface"}`}>
                  <Diya size={20} lit={d.lit} />
                </span>
                <span className={`text-[11px] ${i === 6 ? "font-bold text-ink" : "text-faint"}`}>{i === 6 ? t.me.today : label}</span>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Daily goal: 5 diyas */}
      <section className="rounded-xl border border-line bg-surface p-5">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-xl">{fmt(t.me.goalTitle, { n: DAILY_GOAL })}</h2>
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
          {todayCount >= DAILY_GOAL ? t.me.goalDone : t.me.goalHint}
        </p>
      </section>

      {/* Numbers + shortcuts */}
      <section className="grid grid-cols-2 border-y border-line">
        <div className="py-4 pr-4">
          <p className="font-display text-3xl leading-none">{readCount}</p>
          <p className="mt-1 text-sm text-muted">{fmt(t.me.readOf, { total })}</p>
        </div>
        <div className="border-l border-line py-4 pl-4">
          <p className="font-display text-3xl leading-none">{hydrated ? state.bookmarks.length : 0}</p>
          <p className="mt-1 text-sm text-muted">{t.me.savedCount}</p>
        </div>
      </section>

      <nav className="-mt-4 divide-y divide-line" aria-label={t.me.shortcuts}>
        {[
          { path: "/saved", icon: Bookmark, label: t.me.savedLink, hint: t.me.savedHint },
          { path: "/ask", icon: MessageCircleQuestion, label: t.me.askLink, hint: t.me.askHint },
          { path: "/search", icon: Search, label: t.me.searchLink, hint: t.me.searchHint },
        ].map(({ path, icon: Icon, label, hint }) => (
          <Link key={path} href={href(path)} className="group flex items-center gap-3 py-3.5">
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
          {t.me.settings}
        </h2>
        <div className="mt-1 divide-y divide-line">
          <LanguagePicker />
          <ThemePicker t={t} />
          <Toggle
            label={t.me.translit}
            hint={t.me.translitHint}
            checked={state.settings.showTransliteration}
            onChange={(v) => actions.updateSettings({ showTransliteration: v })}
          />
          <Toggle
            label={t.me.speakMeaning}
            hint={t.me.speakMeaningHint}
            checked={state.settings.speakMeaning}
            onChange={(v) => actions.updateSettings({ speakMeaning: v })}
          />
          <Toggle label={t.me.bigText} checked={state.settings.textSize === "lg"} onChange={(v) => actions.updateSettings({ textSize: v ? "lg" : "md" })} />
        </div>
      </section>

      <section className="space-y-3 border-t border-line pt-6 text-sm leading-relaxed text-muted">
        <p>{t.me.about}</p>
        <button
          type="button"
          className="font-medium text-ink underline decoration-line underline-offset-4 hover:decoration-accent"
          onClick={() => {
            if (confirm(t.me.resetConfirm)) actions.resetProgress();
          }}
        >
          {t.me.reset}
        </button>
      </section>
    </div>
  );
}
