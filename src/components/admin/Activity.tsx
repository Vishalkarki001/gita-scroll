"use client";

import { useState } from "react";
import { BookOpen, LogIn, ShieldCheck, UserPlus } from "lucide-react";
import type { AdminActivity } from "@/lib/admin-api";
import { dateTime } from "./format";

const KINDS = {
  signup: { label: "Signup", icon: UserPlus },
  login: { label: "Login", icon: LogIn },
  reading: { label: "Padhai", icon: BookOpen },
  admin: { label: "Admin", icon: ShieldCheck },
} as const;

function describe(a: AdminActivity): string {
  if (a.kind === "signup") return `ne account banaya (${a.detail ?? "email"})`;
  if (a.kind === "login") return `ne login kiya${a.detail ? ` · ${a.detail}` : ""}`;
  if (a.kind === "reading") return `ne ${a.detail ?? 0} shlok padhe`;
  return a.detail ?? "";
}

export function Activity({ items }: { items: AdminActivity[] }) {
  const [filter, setFilter] = useState<AdminActivity["kind"] | "all">("all");
  const shown = filter === "all" ? items : items.filter((a) => a.kind === filter);
  return (
    <div>
      <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Filter">
        {(["all", "login", "signup", "reading", "admin"] as const).map((k) => (
          <button
            key={k}
            type="button"
            role="radio"
            aria-checked={filter === k}
            onClick={() => setFilter(k)}
            className={`rounded-full border px-3 py-1 text-xs font-semibold ${filter === k ? "border-accent bg-accent text-on-accent" : "border-line bg-surface text-muted"}`}
          >
            {k === "all" ? "Sab" : KINDS[k].label}
          </button>
        ))}
      </div>
      <ol className="mt-3 max-w-3xl divide-y divide-line rounded-xl border border-line bg-surface">
        {shown.length === 0 && <li className="p-4 text-sm text-muted">Abhi kuch nahi.</li>}
        {shown.map((a, i) => {
          const Icon = KINDS[a.kind]?.icon ?? ShieldCheck;
          return (
            <li key={`${a.at}-${i}`} className="flex gap-3 p-3.5">
              <Icon size={16} className="mt-0.5 shrink-0 text-accent" aria-hidden />
              <div className="min-w-0 flex-1 text-sm">
                <p className="leading-snug">
                  <span className="font-semibold">{a.user_name || a.user_email || "—"}</span> {describe(a)}
                </p>
                <p className="mt-0.5 text-xs text-faint">
                  {dateTime(a.at)}
                  {a.user_name && a.user_email ? ` · ${a.user_email}` : ""}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
