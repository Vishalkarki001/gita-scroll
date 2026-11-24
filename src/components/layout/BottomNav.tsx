"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CloudSun, Footprints, Library, MessageCircleQuestion, ScrollText } from "lucide-react";

const TABS = [
  { href: "/", label: "Feed", icon: ScrollText, match: (p: string) => p === "/" },
  { href: "/mood", label: "Mood", icon: CloudSun, match: (p: string) => p.startsWith("/mood") },
  { href: "/ask", label: "Poochho", icon: MessageCircleQuestion, match: (p: string) => p.startsWith("/ask") },
  { href: "/chapters", label: "Adhyay", icon: Library, match: (p: string) => p.startsWith("/chapters") || p.startsWith("/shlok") },
  { href: "/me", label: "Yatra", icon: Footprints, match: (p: string) => p.startsWith("/me") || p.startsWith("/saved") },
] as const;

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="pb-safe relative z-30 shrink-0 border-t border-line bg-bg">
      <ul className="grid h-(--nav-h) grid-cols-5">
        {TABS.map(({ href, label, icon: Icon, match }) => {
          const active = match(pathname);
          return (
            <li key={href}>
              <Link
                href={href}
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
