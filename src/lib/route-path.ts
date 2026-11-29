"use client";

import { useSelectedLayoutSegments } from "next/navigation";

/**
 * The page's own route below app/[lang], e.g. "/welcome" or "/bhagavad-gita/chapter-2".
 * Unlike the URL, this is the same on the server and in the browser — the landing page is served at
 * "/" by a rewrite but is really the "/welcome" route, so menus decide on this, not on usePathname().
 * Call it from components rendered by the [lang] layout.
 */
export function useRoutePath(): string {
  const segments = useSelectedLayoutSegments().filter((s) => !s.startsWith("(") && s !== "__PAGE__");
  return "/" + segments.join("/");
}
