"use client";

import Link from "next/link";
import type { Route } from "next";
import { useAccount } from "@/lib/account";
import { useI18n } from "@/i18n/client";

/** Header / footer button: "Open the app" for members, "Log in" + "Start free" for visitors. */
export function AccountCta({ size = "sm" }: { size?: "sm" | "lg" }) {
  const account = useAccount();
  const { t, href } = useI18n();
  const big = size === "lg";
  const primary = `press inline-flex items-center justify-center rounded-full bg-accent font-semibold text-on-accent hover:opacity-90 ${big ? "h-12 px-7 text-base" : "h-9 px-4 text-sm"}`;
  if (account.status === "signedIn") {
    return (
      <Link href={href("/")} className={primary}>
        {t.pub.openApp}
      </Link>
    );
  }
  return (
    <span className="flex items-center gap-2">
      {!big && (
        <Link href={href("/login")} className="hidden h-9 items-center rounded-full px-3 text-sm font-semibold text-ink hover:bg-surface-2 sm:inline-flex">
          {t.pub.login}
        </Link>
      )}
      <Link href={`${href("/login")}?mode=signup` as Route} className={primary}>
        {big ? t.pub.heroCta : t.pub.startFree}
      </Link>
    </span>
  );
}
