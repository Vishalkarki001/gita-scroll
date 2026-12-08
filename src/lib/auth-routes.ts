/**
 * Which pages need a login. Gita Scroll is members-only: everything needs an account except the
 * pages below (paths without the language prefix). Used by the proxy (server) and the browser.
 */
export const PUBLIC_PATHS: readonly string[] = ["/login", "/offline", "/confirm"];

/** Link-preview images for shared shlok links (WhatsApp etc. fetch them without a login). */
const PREVIEW_IMAGE = /\/opengraph-image(-[\w-]+)?$/;

/**
 * The public Gita library (indexed by search engines): /bhagavad-gita, its chapters, verses and
 * topics, and the landing page that signed-out visitors get at "/" (served from /welcome).
 * The app itself — feed, Ask, saved, streak, admin — still needs a login.
 */
const PUBLIC_LIBRARY = /^\/(?:bhagavad-gita(?:\/.*)?|welcome|about)$/;

export function isPublicPath(path: string): boolean {
  return PUBLIC_PATHS.includes(path) || PREVIEW_IMAGE.test(path) || PUBLIC_LIBRARY.test(path);
}

/** Verses per chapter (checked against the content in tests/content.test.ts). */
export const LIBRARY_VERSE_COUNTS = [47, 72, 43, 42, 29, 47, 30, 28, 34, 42, 55, 20, 35, 27, 20, 24, 28, 78] as const;
const LIBRARY_TOPICS = ["stress", "anger", "fear-and-anxiety", "grief-and-loss", "motivation", "confusion-and-decisions", "focus-and-study", "failure", "overthinking", "peace-of-mind"];

/** Is this a real page of the public library? Anything else under /bhagavad-gita gets a true 404. */
export function isKnownLibraryPath(path: string): boolean {
  if (/^\/(?:bhagavad-gita|welcome)(?:\/opengraph-image(?:-[\w-]+)?)?$/.test(path)) return true;
  const topic = /^\/bhagavad-gita\/for\/([a-z-]+?)(?:\/opengraph-image(?:-[\w-]+)?)?$/.exec(path);
  if (topic) return LIBRARY_TOPICS.includes(topic[1]);
  const m = /^\/bhagavad-gita\/chapter-([1-9]\d?)(?:\/verse-([1-9]\d{0,2}))?(?:\/opengraph-image(?:-[\w-]+)?)?$/.exec(path);
  if (!m) return false;
  const c = Number(m[1]);
  if (c > LIBRARY_VERSE_COUNTS.length) return false;
  return m[2] === undefined || Number(m[2]) <= LIBRARY_VERSE_COUNTS[c - 1];
}
