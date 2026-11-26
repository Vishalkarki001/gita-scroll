"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, RefreshCw, ShieldAlert } from "lucide-react";
import { useAccount } from "@/lib/account";
import { adminApi, type AdminActivity, type AdminStats, type AdminUser } from "@/lib/admin-api";
import { Dashboard } from "./Dashboard";
import { Users } from "./Users";
import { Activity } from "./Activity";

type Tab = "dashboard" | "users" | "activity";
type Data = { stats: AdminStats; users: AdminUser[]; activity: AdminActivity[] };

/** Everything the panel shows, in one round of database calls. */
async function fetchAdminData(): Promise<{ data: Data } | { error: string }> {
  const [stats, users, activity] = await Promise.all([adminApi.stats(), adminApi.users(), adminApi.activity(100)]);
  if (stats.error || users.error || activity.error) return { error: stats.error ?? users.error ?? activity.error ?? "error" };
  return { data: { stats: stats.data!, users: users.data!, activity: activity.data! } };
}

/**
 * Admin panel. The page is only a window: every number and every action comes from a database
 * function that checks is_admin() itself, and the proxy already turned away non-admins.
 */
export function AdminApp() {
  const account = useAccount();
  const [tab, setTab] = useState<Tab>("dashboard");
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const apply = useCallback((r: Awaited<ReturnType<typeof fetchAdminData>>) => {
    setLoading(false);
    if ("error" in r) return setError(r.error);
    setError(null);
    setData(r.data);
  }, []);

  const load = useCallback(() => {
    setLoading(true);
    void fetchAdminData().then(apply);
  }, [apply]);

  const signedIn = account.status === "signedIn";
  useEffect(() => {
    if (!signedIn) return;
    let cancelled = false;
    fetchAdminData().then((r) => {
      if (!cancelled) apply(r);
    });
    return () => {
      cancelled = true;
    };
  }, [signedIn, apply]);

  if (account.status === "loading" || (signedIn && !data && !error)) {
    return (
      <p className="flex items-center gap-2 px-5 pt-8 text-sm text-muted" role="status">
        <Loader2 size={16} className="animate-spin" aria-hidden /> Load ho raha hai…
      </p>
    );
  }

  if (account.status === "signedOut" || error) {
    const notAllowed = account.status === "signedOut" || /not allowed|permission/i.test(error ?? "");
    return (
      <div className="px-5 pt-10 text-center">
        <ShieldAlert size={36} className="mx-auto text-accent" aria-hidden />
        <p className="mt-3 font-display text-2xl">{notAllowed ? "Yeh page sirf admins ke liye hai" : "Data load nahi hua"}</p>
        {!notAllowed && (
          <button type="button" onClick={() => void load()} className="mx-auto mt-4 flex items-center gap-1.5 rounded-full border border-line px-4 py-2 text-sm font-semibold">
            <RefreshCw size={14} aria-hidden /> Dobara try karo
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="px-5 pt-4 pb-12 md:px-5">
      <div className="flex items-center gap-2">
        <div role="tablist" className="grid flex-1 grid-cols-3 gap-1 rounded-full border border-line bg-surface-2 p-1 md:max-w-md md:flex-none md:basis-md">
          {(
            [
              ["dashboard", "Dashboard"],
              ["users", `Users (${data!.users.length})`],
              ["activity", "Activity"],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={tab === k}
              onClick={() => setTab(k)}
              className={`rounded-full py-1.5 text-xs font-semibold md:text-sm ${tab === k ? "bg-surface text-ink shadow-sm" : "text-muted"}`}
            >
              {label}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => void load()} aria-label="Refresh" className="rounded-full border border-line p-2" disabled={loading}>
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} aria-hidden />
        </button>
      </div>

      <div className="mt-4">
        {tab === "dashboard" && <Dashboard stats={data!.stats} />}
        {tab === "users" && <Users users={data!.users} meId={account.account.id} onChanged={() => void load()} />}
        {tab === "activity" && <Activity items={data!.activity} />}
      </div>
    </div>
  );
}
