/**
 * Which pages need a login. Gita Scroll is members-only: everything needs an account except the
 * pages below (paths without the language prefix). Used by the proxy (server) and the browser.
 */
export const PUBLIC_PATHS: readonly string[] = ["/login", "/offline", "/confirm"];

/** Link-preview images for shared shlok links (WhatsApp etc. fetch them without a login). */
const PREVIEW_IMAGE = /\/opengraph-image(-[\w-]+)?$/;

export function isPublicPath(path: string): boolean {
  return PUBLIC_PATHS.includes(path) || PREVIEW_IMAGE.test(path);
}
