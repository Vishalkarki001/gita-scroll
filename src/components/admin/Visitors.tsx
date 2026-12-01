"use client";

import { useEffect, useState } from "react";
import { Globe, Laptop, RefreshCw, Smartphone, Tablet } from "lucide-react";
import { adminApi, type AdminVisitors as Data } from "@/lib/admin-api";
import { BarChart } from "./BarChart";

const PERIODS = [
  { days: 1, label: "Today" },
  { days: 7, label: "7 days" },
  { days: 30, label: "30 days" },
  { days: 90, label: "90 days" },
] as const;

const n = (v: number) => v.toLocaleString("en-IN");
const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : "—");
/** "IN" → 🇮🇳 */
const flag = (code: string | null) => (code && /^[A-Z]{2}$/.test(code) ? String.fromCodePoint(...[...code].map((c) => 0x1f1a5 + c.charCodeAt(0))) : "🌐");
const countryName = (code: string | null) => {
  if (!code) return "Unknown";
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
};
const DEVICE_ICON = { mobile: Smartphone, tablet: Tablet, desktop: Laptop } as const;

function Card({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-line bg-surface p-4">
      <h3 className="font-semibold">{title}</h3>
      {hint && <p className="mt-0.5 text-xs text-muted">{hint}</p>}
      <div className="mt-3">{children}</div>
    </section>
  );
}

/** A labelled bar: share of the biggest value in the list. */
function Row({ label, value, of, icon }: { label: React.ReactNode; value: number; of: number; icon?: React.ReactNode }) {
  return (
    <li className="text-sm">
      <div className="flex items-center justify-between gap-3">
        <span className="flex min-w-0 items-center gap-2 truncate">
          {icon}
          <span className="truncate">{label}</span>
        </span>
        <span className="shrink-0 tabular-nums text-muted">{n(value)}</span>
      </div>
      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-2">
        <div className="h-full rounded-full bg-accent" style={{ width: `${of ? (value / of) * 100 : 0}%` }} />
      </div>
    </li>
  );
}

/**
 * Visitors: how many people opened the public pages (landing, Gita library, login), where they came
 * from, which pages, and how many went on to make an account and read. Counted without cookies.
 */
export function Visitors() {
  const [days, setDays] = useState(7);
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    adminApi.visitors(days).then((res) => {
      if (cancelled) return;
      setLoading(false);
      setError(res.error);
      if (res.data) setData(res.data);
    });
    return () => {
      cancelled = true;
    };
  }, [days, tick]);

  const shown = data && data.days === days ? data : null;
  const period = PERIODS.find((p) => p.days === days)?.label ?? `${days} days`;
  const tiles = [
    { label: "Visitors", value: shown ? n(shown.visitors) : "…", hint: "different people (counted once a day)" },
    { label: "Page views", value: shown ? n(shown.views) : "…", hint: shown ? `${shown.visitors ? (shown.views / shown.visitors).toFixed(1) : 0} pages per visitor` : "" },
    { label: "Signed up", value: shown ? n(shown.signups) : "…", hint: "new accounts in this time" },
    { label: "Sign-up rate", value: shown ? pct(shown.signups, shown.visitors) : "…", hint: "of visitors made an account" },
  ];
  const funnel = shown
    ? [
        { label: "Visited the site", value: shown.visitors },
        { label: "Opened log in / sign up", value: shown.login_visitors },
        { label: "Made an account", value: shown.signups },
        { label: "Read at least one shlok", value: shown.active_signups },
      ]
    : [];
  const top = (list: { visitors: number }[]) => Math.max(1, ...list.map((x) => x.visitors));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">Who visits the public pages, where they come from, and how far they get.</p>
        <div className="flex items-center gap-2">
          <div role="radiogroup" aria-label="Period" className="flex rounded-full border border-line bg-surface-2 p-0.5">
            {PERIODS.map((p) => (
              <button
                key={p.days}
                type="button"
                role="radio"
                aria-checked={days === p.days}
                onClick={() => {
                  setLoading(true);
                  setDays(p.days);
                }}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${days === p.days ? "bg-surface text-ink shadow-sm" : "text-muted"}`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setTick((t) => t + 1);
            }}
            aria-label="Refresh visitors"
            className="grid size-8 place-items-center rounded-full border border-line hover:bg-surface-2"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} aria-hidden />
          </button>
        </div>
      </div>

      {error && <p className="rounded-lg border border-accent/40 bg-accent-soft px-3 py-2 text-sm">Couldn’t load visitors: {error}</p>}

      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label} className="rounded-xl border border-line bg-surface p-3.5">
            <p className="text-xs text-muted">{t.label}</p>
            <p className="mt-1 font-display text-3xl leading-none tabular-nums">{t.value}</p>
            {t.hint && <p className="mt-1 text-[11px] text-faint">{t.hint}</p>}
          </div>
        ))}
      </div>

      {shown && shown.visitors === 0 && (
        <p className="rounded-lg bg-surface-2 px-3 py-2 text-sm text-muted">
          No visits yet in this time. Visits are counted from the day this was switched on — share your link and check back.
        </p>
      )}

      {shown && (
        <>
          <div className="grid gap-4 lg:grid-cols-2">
            <BarChart title="Visitors per day" unit="visitors" period={period} data={shown.daily.map((d) => ({ day: d.day, value: d.visitors }))} />
            <BarChart title="Page views per day" unit="views" period={period} data={shown.daily.map((d) => ({ day: d.day, value: d.views }))} />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card title="How far they got" hint="From the first visit to reading in the app">
              <ul className="space-y-2.5">
                {funnel.map((f) => (
                  <Row key={f.label} label={`${f.label} · ${pct(f.value, shown.visitors)}`} value={f.value} of={Math.max(1, shown.visitors)} />
                ))}
              </ul>
            </Card>
            <Card title="Where they came from" hint="Google, WhatsApp, Instagram, AI chats… (Direct = typed or an app that doesn’t say)">
              {shown.sources.length ? (
                <ul className="space-y-2.5">
                  {shown.sources.map((s) => (
                    <Row key={s.name} label={s.name} value={s.visitors} of={top(shown.sources)} />
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-faint">Nothing yet.</p>
              )}
            </Card>
            <Card title="Top pages" hint="Most opened public pages">
              {shown.pages.length ? (
                <ul className="space-y-2.5">
                  {shown.pages.map((pg) => (
                    <Row key={pg.path} label={<code className="text-xs">{pg.path}</code>} value={pg.views} of={Math.max(1, ...shown.pages.map((x) => x.views))} />
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-faint">Nothing yet.</p>
              )}
            </Card>
            <div className="grid gap-4">
              <Card title="Countries">
                {shown.countries.length ? (
                  <ul className="space-y-2.5">
                    {shown.countries.map((c) => (
                      <Row key={c.code ?? "?"} icon={<span aria-hidden>{flag(c.code)}</span>} label={countryName(c.code)} value={c.visitors} of={top(shown.countries)} />
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-faint">Nothing yet.</p>
                )}
              </Card>
              <Card title="Devices">
                {shown.devices.length ? (
                  <ul className="space-y-2.5">
                    {shown.devices.map((d) => {
                      const Icon = DEVICE_ICON[d.name as keyof typeof DEVICE_ICON] ?? Globe;
                      return <Row key={d.name} icon={<Icon size={14} className="text-muted" aria-hidden />} label={d.name[0].toUpperCase() + d.name.slice(1)} value={d.visitors} of={top(shown.devices)} />;
                    })}
                  </ul>
                ) : (
                  <p className="text-sm text-faint">Nothing yet.</p>
                )}
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
