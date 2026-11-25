"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CloudSun, Footprints, Library, MessageCircleQuestion, ScrollText } from "lucide-react";

import { splitLangPath } from "@/i18n/config";
import { useI18n } from "@/i18n/client";

const TABS = [
  { href: "/", key: "feed", icon: ScrollText, match: (p: string) => p === "/" },
  { href: "/mood", key: "mood", icon: CloudSun, match: (p: string) => p.startsWith("/mood") },
  { href: "/ask", key: "ask", icon: MessageCircleQuestion, match: (p: string) => p.startsWith("/ask") },
  { href: "/chapters", key: "chapters", icon: Library, match: (p: string) => p.startsWith("/chapters") || p.startsWith("/shlok") || p.startsWith("/search") },
  { href: "/me", key: "me", icon: Footprints, match: (p: string) => p.startsWith("/me") || p.startsWith("/saved") },
] as const;

export function BottomNav() {
  const { t, href: localHref } = useI18n();
  const { path: pathname } = splitLangPath(usePathname());
  return (
    <nav aria-label={t.nav.label} className="pb-safe relative z-30 shrink-0 border-t border-line bg-bg">
      <ul className="grid h-(--nav-h) grid-cols-5">
        {TABS.map(({ href, key, icon: Icon, match }) => {
          const active = match(pathname);
          const label = t.nav[key];
          return (
            <li key={href}>
              <Link
                href={localHref(href)}
                aria-current={active ? "page" : undefined}
                className={`relative flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-semibold tracking-wide transition-colors ${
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
