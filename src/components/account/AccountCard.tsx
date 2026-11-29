"use client";

import { useState } from "react";
import type { Route } from "next";
import Link from "next/link";
import { CloudCheck, LogIn, LogOut, Pencil, ShieldCheck } from "lucide-react";
import { signOut, useAccount } from "@/lib/account";
import { useI18n } from "@/i18n/client";
import { Avatar } from "./Avatar";
import { ProfileModal } from "./ProfileModal";
import { flash } from "@/lib/flash";

/** Top of "Meri Yatra": sign-in invitation, or who is signed in with edit / logout. */
export function AccountCard() {
  const account = useAccount();
  const { t, href } = useI18n();
  const [editing, setEditing] = useState(false);
  const [leaving, setLeaving] = useState(false);

  if (account.status === "loading") {
    return <div className="h-[92px] animate-pulse rounded-xl border border-line bg-surface" aria-hidden />;
  }

  if (account.status === "signedOut") {
    const login = `${href("/login")}?next=${encodeURIComponent(href("/me"))}`;
    return (
      <section className="rounded-xl border border-accent/30 bg-accent-soft/60 p-5">
        <h2 className="font-display text-xl">{t.account.signedOutTitle}</h2>
        <p className="mt-1 text-sm text-muted">{t.account.signedOutText}</p>
        <Link
          href={login as Route}
          className="mt-4 flex items-center justify-center gap-2 rounded-full bg-accent py-2.5 text-sm font-semibold text-on-accent"
        >
          <LogIn size={16} aria-hidden /> {t.account.loginCta}
        </Link>
      </section>
    );
  }

  const { account: me } = account;
  return (
    <section className="rounded-xl border border-line bg-surface p-4">
      <div className="flex items-center gap-3.5">
        <Avatar url={me.avatarUrl} label={me.name || me.email} />
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-xl leading-tight">{me.name || me.email.split("@")[0]}</p>
          <p className="truncate text-sm text-muted">{me.email}</p>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-faint">
            <CloudCheck size={13} aria-hidden /> {t.account.syncedNote}
          </p>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="flex items-center justify-center gap-1.5 rounded-full border border-line py-2 text-sm font-semibold hover:border-accent/50"
        >
          <Pencil size={14} aria-hidden /> {t.account.editProfile}
        </button>
        <button
          type="button"
          disabled={leaving}
          onClick={() => {
            setLeaving(true);
            flash("success", t.auth.logoutDone);
            void signOut(href("/login"));
          }}
          className="flex items-center justify-center gap-1.5 rounded-full border border-line py-2 text-sm font-semibold hover:border-accent/50 disabled:opacity-50"
        >
          <LogOut size={14} aria-hidden /> {t.account.logout}
        </button>
      </div>
      {me.isAdmin && (
        <Link
          href={href("/admin")}
          className="mt-2 flex items-center justify-center gap-1.5 rounded-full bg-ink py-2 text-sm font-semibold text-surface"
        >
          <ShieldCheck size={14} aria-hidden /> Admin panel
        </Link>
      )}
      {editing && <ProfileModal onClose={() => setEditing(false)} />}
    </section>
  );
}
