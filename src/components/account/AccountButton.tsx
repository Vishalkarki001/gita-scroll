"use client";

import { useState } from "react";
import Link from "next/link";
import { LogIn } from "lucide-react";
import { useAccount } from "@/lib/account";
import { useI18n } from "@/i18n/client";
import { Avatar } from "./Avatar";
import { ProfileDrawer } from "./ProfileDrawer";

/**
 * Account entry point in the side bar (tablets, desktops): your photo + name opens the account
 * drawer; when signed out it is a clear "Login / Signup" button.
 */
export function SideAccount() {
  const account = useAccount();
  const { t, href } = useI18n();
  const [open, setOpen] = useState(false);
  if (account.status === "loading") return <div className="h-14" aria-hidden />;
  if (account.status === "signedOut") {
    return (
      <Link
        href={href("/login")}
        className="flex items-center justify-center gap-2 rounded-xl bg-accent px-3 py-2.5 text-sm font-semibold text-on-accent hover:opacity-90"
      >
        <LogIn size={16} aria-hidden /> {t.account.loginCta}
      </Link>
    );
  }
  const me = account.account;
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t.account.openProfile}
        className="flex w-full items-center gap-3 rounded-xl border border-line bg-surface p-2.5 text-left hover:border-accent/50"
      >
        <Avatar url={me.avatarUrl} label={me.name || me.email} size={36} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold">{me.name || me.email.split("@")[0]}</span>
          <span className="block truncate text-xs text-muted">{t.account.openProfile}</span>
        </span>
      </button>
      <ProfileDrawer open={open} onOpenChange={setOpen} />
    </>
  );
}

/** Small avatar in the page header when signed in (phones): opens the account drawer. */
export function AccountButton() {
  const account = useAccount();
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  if (account.status !== "signedIn") return null;
  const me = account.account;
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label={t.account.openProfile} className="rounded-full ring-accent/40 hover:ring-2 md:hidden">
        <Avatar url={me.avatarUrl} label={me.name || me.email} size={30} />
      </button>
      <ProfileDrawer open={open} onOpenChange={setOpen} />
    </>
  );
}
