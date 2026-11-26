"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search } from "lucide-react";
import { splitLangPath } from "@/i18n/config";
import { useI18n } from "@/i18n/client";
import { Diya, Wordmark } from "@/components/ui/Brand";
import { SideAccount } from "@/components/account/AccountButton";
import { isPublicPath } from "@/lib/auth-routes";
import { TABS } from "./nav-tabs";

/** Navigation for tablets and desktops (the bottom bar is for phones). */
export function SideNav() {
  const { t, href } = useI18n();
  const { path } = splitLangPath(usePathname());
  if (isPublicPath(path)) return null; // login / offline: nothing behind the menu is open
  return (
    <nav aria-label={t.nav.label} className="hidden h-full w-56 shrink-0 flex-col border-r border-line bg-bg px-4 py-6 md:flex lg:w-64">
      <Link href={href("/")} className="flex items-center gap-2 px-3">
        <Diya size={26} />
        <Wordmark className="text-[1.45rem]" />
      </Link>
      <ul className="mt-8 space-y-1">
        {TABS.map(({ href: tabHref, key, icon: Icon, match }) => {
          const active = match(path);
          return (
            <li key={tabHref}>
              <Link
                href={href(tabHref)}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-semibold transition-colors ${
                  active ? "bg-accent-soft text-accent" : "text-muted hover:bg-surface-2 hover:text-ink"
                }`}
              >
                <Icon size={20} strokeWidth={active ? 2.1 : 1.7} aria-hidden />
                {t.nav[key]}
              </Link>
            </li>
          );
        })}
      </ul>
      <Link
        href={href("/search")}
        className="mt-6 flex items-center gap-3 rounded-xl border border-line bg-surface px-3 py-2.5 text-sm text-muted hover:border-accent/50 hover:text-ink"
      >
        <Search size={17} aria-hidden /> {t.common.search}
      </Link>
      <div className="mt-auto">
        <SideAccount />
      </div>
    </nav>
  );
}
