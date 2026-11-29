"use client";

import type { AdminStats } from "@/lib/admin-api";
import { BarChart } from "./BarChart";
import { LANGUAGE_NAMES } from "./format";

function Tile({
  label,
  value,
  hint,
}: {
  label: string;
  value: number | string;
  hint?: string;
}) {
  return (
    <div className="rounded-xl border border-line bg-surface p-3.5">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 font-display text-3xl leading-none tabular-nums">
        {value}
      </p>
      {hint && <p className="mt-1 text-[11px] text-faint">{hint}</p>}
    </div>
  );
}

export function Dashboard({ stats }: { stats: AdminStats }) {
  const languages = Object.entries(stats.languages ?? {}).sort(
    (a, b) => b[1] - a[1],
  );
  const totalLang = languages.reduce((s, [, n]) => s + n, 0) || 1;
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-6">
        <Tile
          label="Total users"
          value={stats.users}
          hint={`${stats.new_7d} new (7 days)`}
        />
        <Tile
          label="Active today"
          value={stats.active_today}
          hint={`${stats.active_7d} active (7 days)`}
        />
        <Tile label="Logins (7 days)" value={stats.logins_7d} />
        <Tile label="Readers (7 days)" value={stats.readers_7d} />
        <Tile
          label="Shloks read (total)"
          value={stats.shloks_read}
          hint="distinct shloks per user"
        />
        <Tile label="Saved shloks (total)" value={stats.saved} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <BarChart
          title="Daily readers"
          unit="readers"
          data={stats.daily.map((d) => ({ day: d.day, value: d.readers }))}
        />
        <BarChart
          title="Daily logins"
          unit="logins"
          data={stats.daily.map((d) => ({ day: d.day, value: d.logins }))}
        />
        <BarChart
          title="New signups"
          unit="signups"
          data={stats.daily.map((d) => ({ day: d.day, value: d.signups }))}
        />

        <section className="rounded-xl border border-line bg-surface p-4">
          <h3 className="font-semibold">Language</h3>
          <ul className="mt-3 space-y-2">
            {languages.map(([lang, n]) => (
              <li key={lang} className="text-sm">
                <div className="flex justify-between">
                  <span>{LANGUAGE_NAMES[lang] ?? lang}</span>
                  <span className="tabular-nums text-muted">{n}</span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-2">
                  <div
                    className="h-full rounded-full bg-accent"
                    style={{ width: `${(n / totalLang) * 100}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-faint">
            Admins: {stats.admins} · Blocked: {stats.blocked}
          </p>
        </section>
      </div>
    </div>
  );
}
