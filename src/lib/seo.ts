import type { Metadata } from "next";
import { localize, type Lang } from "@/i18n/config";
import { SITE } from "@/lib/site";

export { fitTitle, TITLE_MAX } from "./seo-title";

/** Absolute URL on this site (for structured data and the sitemap). */
export function absolute(path: string): string {
  return new URL(path, SITE.url).toString();
}

/** canonical + hreflang for a page that exists in both languages (English is the default / x-default). */
export function alternates(lang: Lang, path: string): Metadata["alternates"] {
  return {
    canonical: localize(lang, path),
    languages: { en: localize("en", path), hi: localize("hi", path), "x-default": localize("en", path) },
  };
}

/** "karmaṇy-evādhikāras te" → "karmany-evadhikaras te": how people type it into a search box. */
export function plainLatin(text: string): string {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ṁ|ṃ/g, "m");
}

/** First few words of a line, for titles. */
export function firstWords(text: string, n: number): string {
  return text.replace(/[।॥|]/g, " ").trim().split(/\s+/).slice(0, n).join(" ");
}

/** Cuts text at a word boundary for meta descriptions. */
export function clip(text: string, max = 155): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return clean.slice(0, clean.lastIndexOf(" ", max - 1)).replace(/[,;:—-]+$/, "") + "…";
}

export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
