import type { Route } from "next";

/**
 * App languages. English is the default and lives at the plain URLs (/chapters); Hindi lives
 * under /hi/…. Internally every page sits under app/[lang], and src/proxy.ts rewrites plain URLs
 * to the hidden "en" segment. (The verse explanations were first written in Hinglish; that text
 * stays the internal base for moods/highlights but is no longer a UI language.)
 */
export const LANGS = ["en", "hi"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "en";

/** Remembers an explicit choice so "/" opens in that language next time (read by src/proxy.ts). */
export const LANG_COOKIE = "gita-lang";

export function isLang(value: string | undefined | null): value is Lang {
  return (LANGS as readonly string[]).includes(value ?? "");
}

export const LANG_META: Record<Lang, { label: string; short: string; htmlLang: string; ogLocale: string; speechLang: string }> = {
  en: { label: "English", short: "English", htmlLang: "en-IN", ogLocale: "en_IN", speechLang: "en-IN" },
  hi: { label: "हिन्दी", short: "हिन्दी", htmlLang: "hi", ogLocale: "hi_IN", speechLang: "hi-IN" },
};

/**
 * Always a path on this site: exactly one leading "/". Guards redirects against
 * "//evil.com" or "/\\evil.com", which browsers read as another host.
 */
export function sameSitePath(path: string): string {
  return "/" + path.replace(/^[/\\]+/, "");
}

/** "/chapters" in Hindi → "/hi/chapters"; in English (the default) it stays "/chapters". */
export function localize(lang: Lang, path: string): Route {
  const clean = sameSitePath(path);
  if (lang === DEFAULT_LANG) return clean as Route;
  return (clean === "/" ? `/${lang}` : `/${lang}${clean}`) as Route;
}

/** Strips a language prefix: "/en/chapters" → { lang: "en", path: "/chapters" }. */
export function splitLangPath(pathname: string): { lang: Lang; path: string } {
  const [, first, ...rest] = pathname.split("/");
  if (first === "en" || first === "hi") {
    return { lang: first, path: `/${rest.join("/")}` };
  }
  return { lang: DEFAULT_LANG, path: pathname || "/" };
}

/** Fills "{name}" placeholders: fmt("{n} din", { n: 3 }) → "3 din". */
export function fmt(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? `{${k}}`));
}
