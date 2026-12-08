import type { MetadataRoute } from "next";
import { getAllShloks, getChapters, getMoods } from "@/lib/gita";
import { gitaChapterPath, gitaHubPath, gitaTopicPath, gitaVersePath } from "@/lib/paths";
import { absolute } from "@/lib/seo";
import { localize, type Lang } from "@/i18n/config";
import { CONTENT_UPDATED } from "@/lib/site";
import type { Route } from "next";

/** Every public page, in English and Hindi, with hreflang alternates. (App pages need a login and aren't listed.) */
export default function sitemap(): MetadataRoute.Sitemap {
  const entry = (pathFor: (lang: Lang) => Route, priority: number): MetadataRoute.Sitemap =>
    (["en", "hi"] as const).map((lang) => ({
      url: absolute(pathFor(lang)),
      lastModified: CONTENT_UPDATED,
      changeFrequency: "monthly" as const,
      priority,
      alternates: { languages: { en: absolute(pathFor("en")), hi: absolute(pathFor("hi")), "x-default": absolute(pathFor("en")) } },
    }));
  return [
    ...entry((l) => localize(l, "/"), 1),
    ...entry((l) => gitaHubPath(l), 0.9),
    ...entry((l) => localize(l, "/about"), 0.5),
    ...getChapters().flatMap((c) => entry((l) => gitaChapterPath(c.number, l), 0.8)),
    ...getMoods().flatMap((m) => entry((l) => gitaTopicPath(m.id, l), 0.7)),
    ...getAllShloks().flatMap((s) => entry((l) => gitaVersePath(s, l), s.highlight ? 0.7 : 0.6)),
  ];
}
