import { CloudSun, Footprints, Library, MessageCircleQuestion, ScrollText } from "lucide-react";

/** The five main sections — shared by the bottom bar (phones) and the side bar (tablets, desktops). */
export const TABS = [
  { href: "/", key: "feed", icon: ScrollText, match: (p: string) => p === "/" },
  { href: "/mood", key: "mood", icon: CloudSun, match: (p: string) => p.startsWith("/mood") },
  { href: "/ask", key: "ask", icon: MessageCircleQuestion, match: (p: string) => p.startsWith("/ask") },
  { href: "/chapters", key: "chapters", icon: Library, match: (p: string) => p.startsWith("/chapters") || p.startsWith("/shlok") || p.startsWith("/search") },
  { href: "/me", key: "me", icon: Footprints, match: (p: string) => p.startsWith("/me") || p.startsWith("/saved") || p.startsWith("/login") || p.startsWith("/admin") },
] as const;

/** Content widths for pages, shared by PageHeader and the page body so they line up. */
export const PAGE_WIDTH = {
  /** reading pages: a shlok, Ask, search, profile */
  narrow: "max-w-2xl",
  /** lists that become grids on bigger screens: chapters, moods */
  wide: "max-w-5xl",
  /** the admin panel */
  full: "max-w-6xl",
} as const;
export type PageWidth = keyof typeof PAGE_WIDTH;
