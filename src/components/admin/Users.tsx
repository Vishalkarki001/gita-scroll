"use client";

import { useEffect, useMemo, useState } from "react";
import { Ban, ChevronRight, KeyRound, Loader2, Pencil, Search, ShieldCheck, ShieldOff, Trash2, Unlock } from "lucide-react";
import { toast } from "sonner";
import { adminApi, type AdminLogin, type AdminUser } from "@/lib/admin-api";
import { Avatar } from "@/components/account/Avatar";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ConfirmDialog, type ConfirmOptions } from "./ConfirmDialog";
import { ago, dateLabel, dateTime, LANGUAGE_NAMES } from "./format";

type Filter = "all" | "admins" | "blocked" | "new";
const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "admins", label: "Admins" },
  { id: "blocked", label: "Blocked" },
  { id: "new", label: "New (7 days)" },
];
const WEEK = 7 * 86_400_000;

const nameOf = (u: AdminUser) => u.full_name || u.email?.split("@")[0] || "—";

function Badge({ children, tone = "muted" }: { children: React.ReactNode; tone?: "muted" | "accent" }) {
  return (
    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase ${tone === "accent" ? "bg-accent text-on-accent" : "bg-surface-2 text-muted"}`}>
      {children}
    </span>
  );
}

function Badges({ u }: { u: AdminUser }) {
  return (
    <>
      {u.role === "admin" && <Badge tone="accent">Admin</Badge>}
      {u.blocked && <Badge>Blocked</Badge>}
      {u.provider === "google" && <Badge>Google</Badge>}
      {!u.email_confirmed && <Badge>Email pending</Badge>}
    </>
  );
}

/** Everyone who has an account: search, filter, open a person to see details and manage them. */
export function Users({ users, meId, onChanged }: { users: AdminUser[]; meId: string; onChanged: () => void }) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [openId, setOpenId] = useState<string | null>(null);
  // "New" = joined in the 7 days before the panel opened.
  const [now] = useState(() => Date.now());

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return users.filter((u) => {
      if (filter === "admins" && u.role !== "admin") return false;
      if (filter === "blocked" && !u.blocked) return false;
      if (filter === "new" && now - new Date(u.created_at).getTime() > WEEK) return false;
      return !s || `${u.email ?? ""} ${u.full_name ?? ""}`.toLowerCase().includes(s);
    });
  }, [q, filter, users, now]);
  const open = openId ? (users.find((u) => u.id === openId) ?? null) : null;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-sm">
          <Search size={16} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-faint" aria-hidden />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by email or name"
            aria-label="Search users"
            className="h-10 w-full rounded-full border border-line bg-surface pr-4 pl-10 text-sm focus:border-accent/60 focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Filter">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              role="radio"
              aria-checked={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${filter === f.id ? "border-accent bg-accent text-on-accent" : "border-line bg-surface text-muted hover:text-ink"}`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>
      <p className="text-xs text-muted">{shown.length} users · most recently active first</p>

      {/* Bigger screens: a table */}
      <div className="hidden overflow-hidden rounded-xl border border-line bg-surface md:block">
        <table className="w-full text-sm">
          <thead className="border-b border-line bg-surface-2/60 text-left text-xs text-muted">
            <tr>
              <th className="px-4 py-2.5 font-semibold">User</th>
              <th className="px-3 py-2.5 font-semibold">Last seen</th>
              <th className="px-3 py-2.5 text-right font-semibold">Shloks</th>
              <th className="px-3 py-2.5 text-right font-semibold">Saved</th>
              <th className="px-3 py-2.5 text-right font-semibold">Streak</th>
              <th className="px-3 py-2.5 font-semibold">Joined</th>
              <th className="w-8" />
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {shown.map((u) => (
              <tr key={u.id} onClick={() => setOpenId(u.id)} className="cursor-pointer hover:bg-surface-2/60">
                <td className="px-4 py-3">
                  <button type="button" onClick={() => setOpenId(u.id)} className="flex items-center gap-3 text-left" aria-label={`Open ${nameOf(u)}`}>
                    <Avatar url={u.avatar_url} label={u.full_name || u.email || "?"} size={34} />
                    <span className="min-w-0">
                      <span className="flex flex-wrap items-center gap-1.5">
                        <span className="font-semibold">{nameOf(u)}</span>
                        <Badges u={u} />
                      </span>
                      <span className="block truncate text-xs text-muted">{u.email}</span>
                    </span>
                  </button>
                </td>
                <td className="px-3 py-3 text-muted">{ago(u.last_seen_at ?? u.last_sign_in_at)}</td>
                <td className="px-3 py-3 text-right tabular-nums">{u.shloks_read}</td>
                <td className="px-3 py-3 text-right tabular-nums">{u.saved}</td>
                <td className="px-3 py-3 text-right tabular-nums">{u.best_streak}</td>
                <td className="px-3 py-3 text-muted">{dateLabel(u.created_at)}</td>
                <td className="pr-3 text-faint">
                  <ChevronRight size={16} aria-hidden />
                </td>
              </tr>
            ))}
            {shown.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-muted">
                  No users found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Phones: a list */}
      <ul className="space-y-2 md:hidden">
        {shown.map((u) => (
          <li key={u.id}>
            <button type="button" onClick={() => setOpenId(u.id)} className="flex w-full items-center gap-3 rounded-xl border border-line bg-surface p-3 text-left">
              <Avatar url={u.avatar_url} label={u.full_name || u.email || "?"} size={40} />
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-1.5">
                  <span className="truncate font-semibold">{nameOf(u)}</span>
                  <Badges u={u} />
                </span>
                <span className="block truncate text-xs text-muted">{u.email}</span>
                <span className="block text-[11px] text-faint">
                  {ago(u.last_seen_at ?? u.last_sign_in_at)} · {u.shloks_read} shloks · {u.saved} saved
                </span>
              </span>
              <ChevronRight size={16} className="shrink-0 text-faint" aria-hidden />
            </button>
          </li>
        ))}
        {shown.length === 0 && <li className="py-6 text-center text-sm text-muted">No users found.</li>}
      </ul>

      <Sheet open={open !== null} onOpenChange={(o) => !o && setOpenId(null)}>
        {open && <UserSheet key={open.id} u={open} isMe={open.id === meId} onChanged={onChanged} onGone={() => setOpenId(null)} />}
      </Sheet>
    </div>
  );
}

const actionBtn =
  "flex items-center justify-center gap-2 rounded-xl border border-line bg-surface px-3 py-2.5 text-sm font-semibold transition-colors hover:border-accent/50 disabled:opacity-50";

/** One person: details, recent sign-ins, and the admin actions (each confirmed in a popup). */
function UserSheet({ u, isMe, onChanged, onGone }: { u: AdminUser; isMe: boolean; onChanged: () => void; onGone: () => void }) {
  const [logins, setLogins] = useState<AdminLogin[] | null>(null);
  const [confirm, setConfirm] = useState<ConfirmOptions | null>(null);

  useEffect(() => {
    let cancelled = false;
    adminApi.logins(u.id).then(({ data }) => {
      if (!cancelled) setLogins(data ?? []);
    });
    return () => {
      cancelled = true;
    };
  }, [u.id]);

  /** Runs an action; shows a toast; refreshes the list. Returns true when it worked. */
  async function act(run: () => Promise<{ error: string | null }>, done: string, after?: () => void) {
    const { error } = await run();
    if (error) {
      toast.error(`Failed: ${error}`);
      return false;
    }
    toast.success(done);
    onChanged();
    after?.();
    return true;
  }

  const stats: [string, string][] = [
    ["Joined", dateLabel(u.created_at)],
    ["Last login", dateTime(u.last_sign_in_at)],
    ["Shloks read", String(u.shloks_read)],
    ["Saved", String(u.saved)],
    ["Reading days", `${u.reading_days} (last: ${u.last_read_day ?? "—"})`],
    ["Best streak", `${u.best_streak} days`],
    ["Language", LANGUAGE_NAMES[u.language ?? ""] ?? "—"],
    ["Total logins", String(u.logins)],
  ];

  return (
    <SheetContent closeLabel="Close" aria-describedby={undefined}>
      <SheetHeader>
        <div className="flex items-center gap-3">
          <Avatar url={u.avatar_url} label={u.full_name || u.email || "?"} size={48} />
          <div className="min-w-0">
            <SheetTitle className="truncate">{nameOf(u)}</SheetTitle>
            <SheetDescription className="truncate">{u.email}</SheetDescription>
          </div>
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <Badges u={u} />
          {isMe && <Badge>You</Badge>}
        </div>
      </SheetHeader>

      <div className="scroll-area flex-1 space-y-6 overflow-y-auto px-5 py-5">
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
          {stats.map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs text-faint">{k}</dt>
              <dd className="font-medium">{v}</dd>
            </div>
          ))}
        </dl>

        <section>
          <h3 className="eyebrow">Recent logins</h3>
          {logins === null ? (
            <Loader2 size={15} className="mt-3 animate-spin text-faint" aria-hidden />
          ) : logins.length === 0 ? (
            <p className="mt-2 text-sm text-faint">No logins recorded.</p>
          ) : (
            <ul className="mt-2 divide-y divide-line rounded-xl border border-line bg-surface text-sm">
              {logins.map((l, i) => (
                <li key={i} className="flex justify-between gap-3 px-3.5 py-2.5">
                  <span>{dateTime(l.at)}</span>
                  <span className="text-muted">{[l.provider, l.device].filter(Boolean).join(" · ")}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <h3 className="eyebrow">Actions</h3>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button
              type="button"
              className={actionBtn}
              onClick={() =>
                setConfirm({
                  title: "Change name",
                  description: "Leave it empty to remove the name.",
                  confirmLabel: "Save",
                  input: { label: "New name", initial: u.full_name ?? "" },
                  run: (name) => act(() => adminApi.setName(u.id, name), "Name updated"),
                })
              }
            >
              <Pencil size={15} aria-hidden /> Name
            </button>
            {u.provider === "email" && u.email && (
              <button
                type="button"
                className={actionBtn}
                onClick={() =>
                  setConfirm({
                    title: "Password reset email",
                    description: `Send ${u.email} a link to set a new password?`,
                    confirmLabel: "Send email",
                    run: () => act(() => adminApi.sendPasswordReset(u), "Reset email sent"),
                  })
                }
              >
                <KeyRound size={15} aria-hidden /> Reset email
              </button>
            )}
            {!isMe && (
              <button
                type="button"
                className={actionBtn}
                onClick={() => {
                  const make = u.role !== "admin";
                  setConfirm({
                    title: make ? "Make admin?" : "Remove admin?",
                    description: make ? `${u.email} will become an admin and can see every user’s data.` : `${u.email} will no longer be an admin.`,
                    confirmLabel: make ? "Make admin" : "Remove admin",
                    danger: !make,
                    run: () => act(() => adminApi.setRole(u.id, make ? "admin" : "user"), make ? "Now an admin" : "Admin removed"),
                  });
                }}
              >
                {u.role === "admin" ? <ShieldOff size={15} aria-hidden /> : <ShieldCheck size={15} aria-hidden />}
                {u.role === "admin" ? "Remove admin" : "Make admin"}
              </button>
            )}
            {!isMe && (
              <button
                type="button"
                className={actionBtn}
                onClick={() =>
                  setConfirm({
                    title: u.blocked ? "Unblock?" : "Block?",
                    description: u.blocked ? `${u.email} will be able to log in again.` : `${u.email} will be logged out right away and can’t log in.`,
                    confirmLabel: u.blocked ? "Unblock" : "Block",
                    danger: !u.blocked,
                    run: () => act(() => adminApi.setBlocked(u.id, !u.blocked), u.blocked ? "Unblocked" : "Blocked"),
                  })
                }
              >
                {u.blocked ? <Unlock size={15} aria-hidden /> : <Ban size={15} aria-hidden />}
                {u.blocked ? "Unblock" : "Block"}
              </button>
            )}
          </div>
          {isMe && <p className="mt-2 text-xs text-faint">You can’t remove your own admin role or block yourself.</p>}
        </section>

        {!isMe && u.role !== "admin" && (
          <section className="rounded-xl border border-accent/40 bg-accent-soft/40 p-4">
            <h3 className="font-display text-lg">Delete account</h3>
            <p className="mt-1 text-sm text-muted">The account, progress, Ask conversations and photo are erased for good.</p>
            <button
              type="button"
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-accent py-2.5 text-sm font-semibold text-on-accent"
              onClick={() =>
                setConfirm({
                  title: "Delete for good?",
                  description: "This can’t be undone. Type their email to confirm.",
                  confirmLabel: "Delete",
                  danger: true,
                  input: { label: "Email", placeholder: u.email ?? "", mustEqual: u.email ?? "" },
                  run: (typed) =>
                    act(
                      async () => {
                        const res = await adminApi.deleteUser(u.id, typed.trim());
                        if (!res.error) await adminApi.removePhotos(u.id);
                        return res;
                      },
                      "Account deleted",
                      onGone,
                    ),
                })
              }
            >
              <Trash2 size={15} aria-hidden /> Delete
            </button>
          </section>
        )}
      </div>

      {confirm && <ConfirmDialog options={confirm} onClose={() => setConfirm(null)} />}
    </SheetContent>
  );
}
