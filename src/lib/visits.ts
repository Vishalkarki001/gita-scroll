/**
 * Visit counting for the admin "Visitors" section (same as RepUp): where a visitor came from, what
 * kind of device, and whether it's a bot. Plain functions (no React, no browser APIs), shared by
 * /api/v and the tests.
 */

/** Crawlers, link previews, scripts and test browsers: not people. */
const BOT =
  /bot|crawl|spider|slurp|scrape|headless|lighthouse|pagespeed|preview|facebookexternalhit|embedly|monitor|uptime|curl|wget|python|axios|node-fetch|undici|go-http|okhttp|java\/|httpclient|postman|insomnia|phantom|selenium|playwright|puppeteer/i;

export function isBot(ua: string | null | undefined): boolean {
  return !ua || ua.length < 20 || BOT.test(ua);
}

export type Device = "mobile" | "tablet" | "desktop";

export function deviceOf(ua: string): Device {
  if (/iPad|Tablet|PlayBook|Silk|Android(?!.*Mobile)/i.test(ua)) return "tablet";
  if (/Mobi|iPhone|iPod|Android|Opera Mini|IEMobile/i.test(ua)) return "mobile";
  return "desktop";
}

/** Short names people use in links (`?from=insta`) → one name each. */
const TAGS: Record<string, string> = {
  insta: "Instagram", instagram: "Instagram", ig: "Instagram", reel: "Instagram", reels: "Instagram",
  wa: "WhatsApp", whatsapp: "WhatsApp",
  yt: "YouTube", youtube: "YouTube", shorts: "YouTube",
  fb: "Facebook", facebook: "Facebook",
  reddit: "Reddit", quora: "Quora",
  x: "X (Twitter)", twitter: "X (Twitter)",
  linkedin: "LinkedIn", telegram: "Telegram", tg: "Telegram",
  google: "Google", email: "Email", mail: "Email",
};

/** Websites → one name each. The first match wins (Gemini before Google). */
const SITES: [RegExp, string][] = [
  [/(^|\.)gemini\.google\.com$/, "Gemini"],
  [/(^|\.)google\.[a-z.]+$|googlequicksearchbox/, "Google"],
  [/(^|\.)bing\.com$/, "Bing"],
  [/(^|\.)duckduckgo\.com$/, "DuckDuckGo"],
  [/(^|\.)yahoo\.[a-z.]+$/, "Yahoo"],
  [/(^|\.)yandex\.[a-z.]+$/, "Yandex"],
  [/(^|\.)instagram\.com$/, "Instagram"],
  [/(^|\.)(facebook\.com|fb\.com|fb\.me)$/, "Facebook"],
  [/(^|\.)reddit\.com$/, "Reddit"],
  [/(^|\.)quora\.com$/, "Quora"],
  [/(^|\.)(youtube\.com|youtu\.be)$/, "YouTube"],
  [/(^|\.)(t\.co|twitter\.com|x\.com)$/, "X (Twitter)"],
  [/(^|\.)(linkedin\.com|lnkd\.in)$/, "LinkedIn"],
  [/(^|\.)(whatsapp\.com|wa\.me)$/, "WhatsApp"],
  [/(^|\.)(t\.me|telegram\.org)$/, "Telegram"],
  [/(^|\.)(chatgpt\.com|openai\.com)$/, "ChatGPT"],
  [/(^|\.)perplexity\.ai$/, "Perplexity"],
  [/(^|\.)claude\.ai$/, "Claude"],
  [/(^|\.)copilot\.microsoft\.com$/, "Copilot"],
];

/**
 * Where a visit came from: the `?from=` tag if the link had one, else the website that sent them,
 * else "Direct" (typed the address, a bookmark, or an app that doesn't say, like WhatsApp).
 */
export function sourceOf(referrer: string | null | undefined, tag: string | null | undefined, ownHost?: string): string {
  const t = (tag ?? "").toLowerCase().replace(/[^a-z0-9_.-]/g, "").slice(0, 30);
  if (t) return TAGS[t] ?? t;
  let host = "";
  try {
    const u = new URL(referrer ?? "");
    host = u.protocol === "android-app:" ? u.host : u.hostname;
  } catch {
    return "Direct";
  }
  host = host.toLowerCase().replace(/^(www|m|l|lm|mobile)\./, "");
  if (!host || (ownHost && host === ownHost.toLowerCase().replace(/^www\./, ""))) return "Direct";
  for (const [re, name] of SITES) if (re.test(host)) return name;
  return host.slice(0, 40);
}

/** A page address as it's stored: just the path, lower case, no query. Null when it isn't one of ours. */
export function cleanPath(p: unknown): string | null {
  if (typeof p !== "string" || !p.startsWith("/")) return null;
  const path = p.split(/[?#]/)[0].toLowerCase();
  if (path.length > 200 || !/^\/[a-z0-9/_.-]*$/.test(path)) return null;
  return path.length > 1 ? path.replace(/\/+$/, "") : path;
}

/** Calendar day in India, "2026-12-01": the visitor code changes with it. */
export function indiaDay(now = new Date()): string {
  return new Date(now.getTime() + 330 * 60_000).toISOString().slice(0, 10);
}
