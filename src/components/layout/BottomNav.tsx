"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Flame, MessageCircleHeart, Smile, UserRound } from "lucide-react";

const TABS = [
  { href: "/", label: "Feed", icon: Flame, match: (p: string) => p === "/" },
  { href: "/mood", label: "Mood", icon: Smile, match: (p: string) => p.startsWith("/mood") },
  { href: "/ask", label: "Poochho", icon: MessageCircleHeart, match: (p: string) => p.startsWith("/ask") },
  { href: "/chapters", label: "Adhyay", icon: BookOpen, match: (p: string) => p.startsWith("/chapters") || p.startsWith("/shlok") },
  { href: "/me", label: "Meri Yatra", icon: UserRound, match: (p: string) => p.startsWith("/me") || p.startsWith("/saved") },
] as const;

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="pb-safe shrink-0 border-t border-white/10 bg-night">
      <ul className="grid h-(--nav-h) grid-cols-5">
        {TABS.map(({ href, label, icon: Icon, match }) => {
          const active = match(pathname);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex h-full flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
                  active ? "text-saffron" : "text-cream/55 hover:text-cream"
                }`}
              >
                <Icon size={22} strokeWidth={active ? 2.4 : 1.8} aria-hidden />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
