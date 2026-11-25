import { NextResponse, type NextRequest } from "next/server";
import { LANG_COOKIE, sameSitePath } from "@/i18n/config";

/**
 * Language routing:
 * - /en/… and /hi/… are served as they are.
 * - Plain URLs are Hinglish: rewritten to the hidden /hl/… segment (the URL stays clean).
 *   If someone picked English or Hindi earlier (cookie), a plain URL redirects to their language.
 * - /hl/… typed by hand redirects to the clean URL.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const first = pathname.split("/")[1];

  if (first === "en" || first === "hi") return NextResponse.next();

  if (first === "hl") {
    const clean = sameSitePath(pathname.slice(3));
    return NextResponse.redirect(new URL(`${clean}${search}`, request.url), 308);
  }

  const preferred = request.cookies.get(LANG_COOKIE)?.value;
  if (preferred === "en" || preferred === "hi") {
    const path = sameSitePath(pathname);
    const target = path === "/" ? `/${preferred}` : `/${preferred}${path}`;
    return NextResponse.redirect(new URL(`${target}${search}`, request.url), 307);
  }

  return NextResponse.rewrite(new URL(`/hl${pathname === "/" ? "" : pathname}${search}`, request.url));
}

export const config = {
  // Pages only: skip API, content files, Next internals, the service worker and any file with an extension.
  matcher: ["/((?!api|content|_next|sw\\.js|icons|manifest\\.webmanifest|.*\\..*).*)"],
};
