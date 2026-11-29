"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Activity as ActivityIcon, ArrowLeft, LayoutDashboard, Loader2, RefreshCw, ShieldAlert, Users as UsersIcon } from "lucide-react";
import { useAccount } from "@/lib/account";
import { adminApi, type AdminActivity, type AdminStats, type AdminUser } from "@/lib/admin-api";
import { useI18n } from "@/i18n/client";
import { Avatar } from "@/components/account/Avatar";
import { Diya, Wordmark } from "@/components/ui/Brand";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { SidebarThemeButton, ThemeIconButton } from "@/components/layout/ThemeMenu";
import { Dashboard } from "./Dashboard";
import { Users } from "./Users";
import { Activity } from "./Activity";

type Section = "dashboard" | "users" | "activity";
type Data = { stats: AdminStats; users: AdminUser[]; activity: AdminActivity[] };

const NAV: { id: Section; label: string; title: string; icon: typeof UsersIcon }[] = [
  { id: "dashboard", label: "Dashboard", title: "Dashboard", icon: LayoutDashboard },
  { id: "users", label: "Users", title: "Users", icon: UsersIcon },
  { id: "activity", label: "Activity", title: "Activity — who did what, when", icon: ActivityIcon },
];

function sectionFromHash(): Section {
  const h = typeof window === "undefined" ? "" : window.location.hash.slice(1);
  return h === "users" || h === "activity" ? h : "dashboard";
}

/** Everything the panel shows, in one round of database calls. */
async function fetchAdminData(): Promise<{ data: Data } | { error: string }> {
  const [stats, users, activity] = await Promise.all([adminApi.stats(), adminApi.users(), adminApi.activity(100)]);
  if (stats.error || users.error || activity.error) return { error: stats.error ?? users.error ?? activity.error ?? "error" };
  return { data: { stats: stats.data!, users: users.data!, activity: activity.data! } };
}

/**
 * Admin panel (/admin) with its own side bar, like RepUp's. The page is only a window: the proxy
 * already turned away non-admins, and every number and action comes from a database function that
 * checks is_admin() itself.
 */
export function AdminApp() {
  const account = useAccount();
  const { href } = useI18n();
  const [section, setSection] = useState<Section>(sectionFromHash);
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

  // Section lives in the URL hash (#users, #activity), so refresh / back keep your place.
  useEffect(() => {
    const onHash = () => setSection(sectionFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  const go = (s: Section) => {
    setSection(s);
    history.replaceState(null, "", s === "dashboard" ? window.location.pathname : `#${s}`);
    document.getElementById("admin-scroll")?.scrollTo({ top: 0 });
  };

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
      <div className="grid h-full place-items-center" role="status">
        <p className="flex items-center gap-2 text-sm text-muted">
          <Loader2 size={16} className="animate-spin" aria-hidden /> Opening the admin panel…
        </p>
      </div>
    );
  }

  if (account.status === "signedOut" || error || !data) {
    const notAllowed = account.status === "signedOut" || /not allowed|permission/i.test(error ?? "");
    return (
      <div className="grid h-full place-items-center px-5 text-center">
        <div>
          <ShieldAlert size={36} className="mx-auto text-accent" aria-hidden />
          <p className="mt-3 font-display text-2xl">{notAllowed ? "This page is for admins only" : "Couldn’t load the data"}</p>
          <div className="mt-5 flex justify-center gap-2">
            {!notAllowed && (
              <button type="button" onClick={load} className="flex items-center gap-1.5 rounded-full border border-line px-4 py-2 text-sm font-semibold">
                <RefreshCw size={14} aria-hidden /> Try again
              </button>
            )}
            <Link href={href("/")} className="flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-bg">
              <ArrowLeft size={14} aria-hidden /> Back to the app
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const me = account.account;
  const current = NAV.find((n) => n.id === section)!;
  const counts: Partial<Record<Section, number>> = { users: data.users.length };

  return (
    <div className="flex h-full">
      <Sidebar aria-label="Admin">
        <SidebarHeader className="pt-5">
          <div className="flex items-center gap-2 px-1 group-data-[collapsible=icon]:flex-col group-data-[collapsible=icon]:px-0">
            <Link href={href("/")} className="flex min-w-0 flex-1 items-center gap-2 px-1.5 group-data-[collapsible=icon]:flex-none group-data-[collapsible=icon]:px-0">
              <Diya size={26} />
              <span className="min-w-0 group-data-[collapsible=icon]:hidden">
                <Wordmark className="block truncate text-[1.3rem] leading-none" />
                <span className="text-[11px] font-bold tracking-widest text-accent uppercase">Admin</span>
              </span>
            </Link>
            <SidebarTrigger label="Toggle sidebar" />
          </div>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup className="pt-4">
            <SidebarGroupLabel>Manage</SidebarGroupLabel>
            <SidebarMenu>
              {NAV.map(({ id, label, icon: Icon }) => (
                <SidebarMenuItem key={id}>
                  <SidebarMenuButton isActive={section === id} onClick={() => go(id)} aria-current={section === id ? "page" : undefined} tooltip={label}>
                    <Icon aria-hidden />
                    <span className="flex flex-1 items-center justify-between">
                      {label}
                      {counts[id] !== undefined && <span className="text-xs font-medium text-faint tabular-nums">{counts[id]}</span>}
                    </span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter className="border-t border-line">
          <SidebarThemeButton />
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild tooltip="Back to the app">
                <Link href={href("/")}>
                  <ArrowLeft aria-hidden />
                  <span>Back to the app</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
          <div className="flex items-center gap-2.5 rounded-xl px-1.5 py-1.5 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
            <Avatar url={me.avatarUrl} label={me.name || me.email} size={32} />
            <div className="min-w-0 leading-tight group-data-[collapsible=icon]:hidden">
              <p className="truncate text-sm font-semibold">{me.name || me.email.split("@")[0]}</p>
              <p className="truncate text-xs text-muted">{me.email}</p>
            </div>
          </div>
        </SidebarFooter>
        <SidebarRail label="Toggle sidebar" />
      </Sidebar>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="pt-safe sticky top-0 z-10 border-b border-line bg-bg/92 backdrop-blur-md">
          <div className="flex h-14 items-center gap-2 px-4 md:px-6">
            <Link href={href("/")} aria-label="Back to the app" className="-ml-1.5 grid size-9 place-items-center rounded-full hover:bg-surface-2 md:hidden">
              <ArrowLeft size={18} aria-hidden />
            </Link>
            <h1 className="min-w-0 flex-1 truncate font-display text-lg">{current.title}</h1>
            <ThemeIconButton className="md:hidden" />
            <button
              type="button"
              onClick={load}
              disabled={loading}
              aria-label="Refresh"
              title="Refresh"
              className="flex h-9 items-center gap-1.5 rounded-full border border-line px-3 text-sm font-semibold hover:bg-surface-2 disabled:opacity-60"
            >
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} aria-hidden />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
          {/* Phones: the sections as tabs (the side bar is for bigger screens) */}
          <div role="tablist" className="flex gap-1 px-4 pb-2.5 md:hidden">
            {NAV.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={section === id}
                onClick={() => go(id)}
                className={`flex-1 rounded-full py-1.5 text-xs font-semibold ${section === id ? "bg-accent text-on-accent" : "bg-surface-2 text-muted"}`}
              >
                {label}
                {counts[id] !== undefined && ` (${counts[id]})`}
              </button>
            ))}
          </div>
        </header>

        <div id="admin-scroll" className="scroll-area min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-6xl px-4 py-5 md:px-6 md:py-6">
            {section === "dashboard" && <Dashboard stats={data.stats} />}
            {section === "users" && <Users users={data.users} meId={me.id} onChanged={load} />}
            {section === "activity" && <Activity items={data.activity} />}
          </div>
        </div>
      </div>
    </div>
  );
}
