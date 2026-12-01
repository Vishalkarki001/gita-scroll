"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { splitLangPath } from "@/i18n/config";
import { useI18n } from "@/i18n/client";
import { isPublicPath } from "@/lib/auth-routes";
import { useRoutePath } from "@/lib/route-path";
import { TABS } from "./nav-tabs";

export function BottomNav() {
  const { t, href: localHref } = useI18n();
  const { path: pathname } = splitLangPath(usePathname());
  const route = useRoutePath();
  if (isPublicPath(route) || route.startsWith("/admin")) return null; // login / offline; admin has its own navigation
  return (
    <nav aria-label={t.nav.label} className="pb-safe relative z-30 shrink-0 border-t border-line bg-bg md:hidden">
      <ul className="grid h-(--nav-h) grid-cols-5">
        {TABS.map(({ href, key, icon: Icon, match }) => {
          const active = match(pathname);
          const label = t.nav[key];
          return (
            <li key={href}>
              <Link
                href={localHref(href)}
                aria-current={active ? "page" : undefined}
                className={`press relative flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-semibold tracking-wide transition-colors ${
                  active ? "text-accent" : "text-muted hover:text-ink"
                }`}
              >
                <span
                  aria-hidden
                  className={`absolute top-0 h-[3px] w-8 rounded-b-full bg-accent transition-opacity ${active ? "opacity-100" : "opacity-0"}`}
                />
                <Icon size={21} strokeWidth={active ? 2.1 : 1.6} aria-hidden />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
