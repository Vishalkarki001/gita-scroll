import type { MetadataRoute } from "next";
import { absolute } from "@/lib/seo";

/**
 * Public library open to every crawler; app and API pages closed. Search and AI answer engines are
 * also named one by one: a bot that finds its own name follows only that group, so each group
 * repeats the same closed list, and nobody has to guess whether "*" was meant for them.
 */
const AI_AND_SEARCH_BOTS = [
  "Googlebot",
  "Google-Extended", // Gemini / AI Overviews grounding
  "Bingbot", // Bing, Copilot, and ChatGPT search's index
  "GPTBot",
  "OAI-SearchBot", // ChatGPT search
  "ChatGPT-User",
  "PerplexityBot",
  "Perplexity-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "Applebot",
  "Applebot-Extended",
  "DuckDuckBot",
  "YandexBot",
  "meta-externalagent",
  "CCBot",
];

export default function robots(): MetadataRoute.Robots {
  const closed = ["/api/", "/content/", "/admin", "/hi/admin", "/login", "/hi/login", "/confirm", "/hi/confirm", "/welcome", "/hi/welcome", "/reset-password", "/hi/reset-password"];
  return {
    rules: [
      { userAgent: AI_AND_SEARCH_BOTS, allow: "/", disallow: closed },
      { userAgent: "*", allow: "/", disallow: closed },
    ],
    sitemap: absolute("/sitemap.xml"),
  };
}
