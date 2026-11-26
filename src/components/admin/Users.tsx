"use client";

import { useMemo, useState } from "react";
import { Ban, ChevronDown, KeyRound, Loader2, Pencil, Search, Shield, ShieldOff, Trash2, Unlock } from "lucide-react";
import { adminApi, type AdminLogin, type AdminUser } from "@/lib/admin-api";
import { Avatar } from "@/components/account/Avatar";
import { ago, dateLabel, dateTime, LANGUAGE_NAMES } from "./format";

const actionBtn =
  "flex items-center justify-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold hover:border-accent/50 disabled:opacity-50";

export function Users({ users, meId, onChanged }: { users: AdminUser[]; meId: string; onChanged: () => void }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return users;
    return users.filter((u) => `${u.email ?? ""} ${u.full_name ?? ""}`.toLowerCase().includes(s));
  }, [q, users]);

  return (
    <div>
      <div className="relative">
        <Search size={16} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-faint" aria-hidden />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Email ya naam se dhoondho"
          aria-label="Users dhoondho"
          className="h-10 w-full rounded-full border border-line bg-surface pr-4 pl-10 text-sm focus:border-accent/60 focus:outline-none"
        />
      </div>
      <p className="mt-2 text-xs text-muted">{shown.length} users · sabse haal mein active upar</p>
      <ul className="mt-2 space-y-2">
        {shown.map((u) => (
          <UserRow key={u.id} u={u} isMe={u.id === meId} open={open === u.id} onToggle={() => setOpen(open === u.id ? null : u.id)} onChanged={onChanged} />
        ))}
      </ul>
    </div>
  );
}

function Badge({ children, tone = "muted" }: { children: React.ReactNode; tone?: "muted" | "accent" }) {
  return (
    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase ${tone === "accent" ? "bg-accent text-on-accent" : "bg-surface-2 text-muted"}`}>
      {children}
    </span>
  );
}

function UserRow({ u, isMe, open, onToggle, onChanged }: { u: AdminUser; isMe: boolean; open: boolean; onToggle: () => void; onChanged: () => void }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [logins, setLogins] = useState<AdminLogin[] | null>(null);

  async function act(name: string, run: () => Promise<{ error: string | null }>, done: string) {
    setBusy(name);
    setMessage(null);
    const { error } = await run();
    setBusy(null);
    setMessage(error ? `Nahi hua: ${error}` : done);
    if (!error) onChanged();
  }

  async function toggle() {
    onToggle();
    if (!open && logins === null) {
      const { data } = await adminApi.logins(u.id);
      setLogins(data ?? []);
    }
  }

  return (
    <li className="rounded-xl border border-line bg-surface">
      <button type="button" onClick={toggle} aria-expanded={open} className="flex w-full items-center gap-3 p-3 text-left">
        <Avatar url={u.avatar_url} label={u.full_name || u.email || "?"} size={40} />
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-1.5">
            <span className="truncate font-semibold">{u.full_name || u.email?.split("@")[0] || "—"}</span>
            {u.role === "admin" && <Badge tone="accent">Admin</Badge>}
            {u.blocked && <Badge>Blocked</Badge>}
            {u.provider === "google" && <Badge>Google</Badge>}
            {!u.email_confirmed && <Badge>Email pending</Badge>}
          </span>
          <span className="block truncate text-xs text-muted">{u.email}</span>
          <span className="block text-[11px] text-faint">
            Last seen {ago(u.last_seen_at ?? u.last_sign_in_at)} · {u.shloks_read} shlok · {u.saved} saved
          </span>
        </span>
        <ChevronDown size={16} className={`shrink-0 text-faint transition-transform ${open ? "rotate-180" : ""}`} aria-hidden />
      </button>

      {open && (
        <div className="border-t border-line p-3.5 text-sm">
          <dl className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
            <div>
              <dt className="text-faint">Account bana</dt>
              <dd>{dateLabel(u.created_at)}</dd>
            </div>
            <div>
              <dt className="text-faint">Aakhri login</dt>
              <dd>{dateTime(u.last_sign_in_at)}</dd>
            </div>
            <div>
              <dt className="text-faint">Padhne ke din</dt>
              <dd>
                {u.reading_days} (aakhri: {u.last_read_day ?? "—"})
              </dd>
            </div>
            <div>
              <dt className="text-faint">Best streak</dt>
              <dd>{u.best_streak} din</dd>
            </div>
            <div>
              <dt className="text-faint">Bhasha</dt>
              <dd>{LANGUAGE_NAMES[u.language ?? ""] ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-faint">Kul logins</dt>
              <dd>{u.logins}</dd>
            </div>
          </dl>

          <h4 className="mt-4 text-xs font-semibold text-muted">Haal ke logins</h4>
          {logins === null ? (
            <Loader2 size={14} className="mt-2 animate-spin text-faint" aria-hidden />
          ) : logins.length === 0 ? (
            <p className="mt-1 text-xs text-faint">Koi record nahi.</p>
          ) : (
            <ul className="mt-1 space-y-0.5 text-xs">
              {logins.map((l, i) => (
                <li key={i} className="flex justify-between gap-2">
                  <span>{dateTime(l.at)}</span>
                  <span className="text-muted">{[l.provider, l.device].filter(Boolean).join(" · ")}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              className={actionBtn}
              disabled={busy !== null}
              onClick={() => {
                const name = prompt("Naya naam (khaali chhodo toh naam hat jaayega):", u.full_name ?? "");
                if (name !== null) void act("name", () => adminApi.setName(u.id, name), "Naam badal gaya");
              }}
            >
              <Pencil size={13} aria-hidden /> Naam
            </button>
            {u.provider === "email" && u.email && (
              <button
                type="button"
                className={actionBtn}
                disabled={busy !== null}
                onClick={() => {
                  if (confirm(`${u.email} ko password reset ka email bhejein?`)) void act("reset", () => adminApi.sendPasswordReset(u), "Reset email bhej diya");
                }}
              >
                <KeyRound size={13} aria-hidden /> Reset email
              </button>
            )}
            {!isMe && (
              <button
                type="button"
                className={actionBtn}
                disabled={busy !== null}
                onClick={() => {
                  const make = u.role !== "admin";
                  if (confirm(make ? `${u.email} ko admin banana hai? Admin sab users ka data dekh sakta hai.` : `${u.email} se admin hatana hai?`))
                    void act("role", () => adminApi.setRole(u.id, make ? "admin" : "user"), make ? "Ab admin hai" : "Admin hata diya");
                }}
              >
                {u.role === "admin" ? <ShieldOff size={13} aria-hidden /> : <Shield size={13} aria-hidden />}
                {u.role === "admin" ? "Admin hatao" : "Admin banao"}
              </button>
            )}
            {!isMe && (
              <button
                type="button"
                className={actionBtn}
                disabled={busy !== null}
                onClick={() => {
                  if (confirm(u.blocked ? `${u.email} ko unblock karna hai?` : `${u.email} ko block karna hai? Woh turant logout ho jaayenge.`))
                    void act("block", () => adminApi.setBlocked(u.id, !u.blocked), u.blocked ? "Unblock ho gaya" : "Block ho gaya");
                }}
              >
                {u.blocked ? <Unlock size={13} aria-hidden /> : <Ban size={13} aria-hidden />}
                {u.blocked ? "Unblock" : "Block"}
              </button>
            )}
            {!isMe && u.role !== "admin" && (
              <button
                type="button"
                className={`${actionBtn} border-accent/50 text-accent`}
                disabled={busy !== null}
                onClick={() => {
                  const typed = prompt(`Hamesha ke liye delete. Confirm karne ke liye unka email likho:\n${u.email}`);
                  if (typed === null) return;
                  void act(
                    "delete",
                    async () => {
                      const res = await adminApi.deleteUser(u.id, typed);
                      if (!res.error) await adminApi.removePhotos(u.id);
                      return res;
                    },
                    "Delete ho gaya",
                  );
                }}
              >
                <Trash2 size={13} aria-hidden /> Delete
              </button>
            )}
          </div>
          {busy && <Loader2 size={14} className="mt-2 animate-spin text-faint" aria-hidden />}
          {message && (
            <p role="status" className="mt-2 text-xs font-semibold text-accent">
              {message}
            </p>
          )}
        </div>
      )}
    </li>
  );
}
