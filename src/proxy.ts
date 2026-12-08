import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_LANG, LANG_COOKIE, localize, sameSitePath, splitLangPath } from "@/i18n/config";
import { isKnownLibraryPath, isPublicPath } from "@/lib/auth-routes";
import { isSupabaseConfigured, safeNext, SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase/env";

/**
 * Runs before every page request (Next.js 16 "Proxy", formerly Middleware).
 *
 * 1. Language routing
 *    - /hi/… (Hindi) is served as it is.
 *    - Plain URLs are English (the default): rewritten to the hidden /en/… segment (the URL stays clean).
 *      If someone picked English or Hindi earlier (cookie), a plain URL redirects to their language.
 *    - /en/… typed by hand, and old Hinglish /hl/… links, redirect to the clean URL.
 *
 * 2. Authentication (the server's front door) — the app is members-only
 *    - Every page and every adhyay content file needs a login. The session JWT is verified
 *      (signature + expiry) and refreshed here on every request; responses are marked private.
 *    - Signed out: pages redirect to /login (remembering where you were going), content files
 *      answer 401. Open to everyone (see auth-routes.ts): /login, /confirm, /offline, link-preview
 *      images, and the public Gita library (/bhagavad-gita/…) — plus "/" shows the landing page.
 *    - /login sends signed-in people on to the feed.
 *    - /admin is for admins only: the role is read from the database with the user's own session,
 *      and everyone else is sent back to their profile. (The admin functions check again.)
 *    The data itself is protected separately by Row Level Security in the database, so even a
 *    request that skips this page entirely can only ever reach the signed-in user's own rows.
 *    /api/ask checks the session itself (API routes don't pass through here).
 */

const ADMIN_ONLY = ["/admin"];
/** Pages a signed-in person is sent away from. */
const SIGNED_OUT_ONLY = ["/login"];

/** Supabase stores the session in cookies named sb-<project>-auth-token(.0, .1 …). */
function hasSessionCookie(request: NextRequest): boolean {
  return request.cookies.getAll().some((c) => c.name.startsWith("sb-") && c.name.includes("-auth-token"));
}

export async function proxy(request: NextRequest) {
  const { pathname, search, searchParams } = request.nextUrl;
  const first = pathname.split("/")[1];

  // Safety net: if Supabase falls back to the Site URL (e.g. the redirect URL isn't allow-listed),
  // a login / confirm / reset `code` can land on any page. Hand it to the callback so it isn't lost.
  // (Not on /confirm itself: that page carries token_hash on purpose, until "Continue" is pressed.)
  if ((searchParams.has("code") || searchParams.has("token_hash")) && !/^\/(?:hi\/|en\/)?confirm$/.test(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/api/auth/callback";
    if (!url.searchParams.has("next")) url.searchParams.set("next", sameSitePath(pathname));
    return NextResponse.redirect(url, 307);
  }

  // Adhyay content files (/content/<lang>/<n>): no language routing, but the same login check.
  const isContent = first === "content";

  // ---- 1. language ----
  const prefixed = first === "hi";
  // Link-preview images are public, and Next writes their URLs with the hidden /en segment: serve
  // them as they are, so WhatsApp / X / Google don't have to follow a redirect to fetch the card.
  if (first === DEFAULT_LANG && /\/opengraph-image(?:-[\w-]+)?$/.test(pathname)) return NextResponse.next();
  if (!isContent && (first === DEFAULT_LANG || first === "hl")) {
    // /en/… typed by hand, or an old Hinglish link (that language was retired) → the clean English URL
    const clean = sameSitePath(pathname.slice(first.length + 1));
    return NextResponse.redirect(new URL(`${clean}${search}`, request.url), 308);
  }
  if (!isContent && !prefixed) {
    // Someone who picked Hindi earlier (cookie) gets Hindi for plain URLs.
    const preferred = request.cookies.get(LANG_COOKIE)?.value;
    if (preferred === "hi") {
      const path = sameSitePath(pathname);
      const target = path === "/" ? `/${preferred}` : `/${preferred}${path}`;
      return NextResponse.redirect(new URL(`${target}${search}`, request.url), 307);
    }
  }
  // English pages are served from the hidden /en segment.
  const rewriteTo = isContent || prefixed ? null : new URL(`/${DEFAULT_LANG}${pathname === "/" ? "" : pathname}${search}`, request.url);
  const pass = () => (rewriteTo ? NextResponse.rewrite(rewriteTo, { request }) : NextResponse.next({ request }));

  // ---- 2. authentication ----
  const { lang, path } = splitLangPath(pathname);
  const isPublic = !isContent && isPublicPath(path);
  const withSession = hasSessionCookie(request);
  if (!isSupabaseConfigured) {
    // Without the Supabase settings nothing can be checked: fine for a local preview, never in production.
    if (process.env.NODE_ENV === "production") return new Response("Service unavailable", { status: 503 });
    return pass();
  }
  // A made-up address inside the public library (e.g. /bhagavad-gita/chapter-19) is a real 404 for
  // search engines, not an empty page with status 200.
  if (path.startsWith("/bhagavad-gita") && !isKnownLibraryPath(path)) {
    return NextResponse.rewrite(new URL(`/${lang}/not-a-page`, request.url), { status: 404 });
  }
  if (isPublic && !withSession) return pass();

  const toLogin = () => {
    // An expired / already-used reset link lands without a session: say so on the login page.
    if (path === "/reset-password") return localize(lang, "/login?error=link");
    const login = new URL(localize(lang, "/login"), request.url);
    const back = `${pathname}${search}`;
    if (path !== "/" && path !== "/login") login.searchParams.set("next", back);
    return login.pathname + login.search;
  };
  // Signed-out visitors (and search engines) get the public landing page at "/" — same URL,
  // so the home page can rank; members get their feed there.
  const landing = () => NextResponse.rewrite(new URL(`/${lang}/welcome${search}`, request.url), { request });

  // No session cookie at all: no need to ask anyone.
  if (!withSession && path === "/") return landing();
  if (!withSession && !isPublic) {
    if (isContent) return Response.json({ error: "login required" }, { status: 401, headers: { "Cache-Control": "no-store" } });
    const res = NextResponse.redirect(new URL(toLogin(), request.url), 307);
    res.headers.set("Cache-Control", "private, no-store");
    return res;
  }

  let response = pass();
  let cookiesChanged = false;
  const supabase = createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet, headers) {
        cookiesChanged = true;
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = pass();
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers ?? {}).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
  });

  // Verifies the JWT (signature + expiry) and refreshes it when needed. Never trust getSession() here.
  let userId: string | null = null;
  try {
    const { data } = await supabase.auth.getClaims();
    userId = typeof data?.claims?.sub === "string" ? data.claims.sub : null;
  } catch {
    userId = null; // auth server unreachable: treat as signed out, never as signed in
  }
  const signedIn = userId !== null;

  const redirectTo = (target: string) => {
    const res = NextResponse.redirect(new URL(target, request.url), 307);
    response.cookies.getAll().forEach((c) => res.cookies.set(c)); // keep refreshed session cookies
    res.headers.set("Cache-Control", "private, no-store");
    return res;
  };

  if (!signedIn && path === "/") {
    const res = landing();
    response.cookies.getAll().forEach((c) => res.cookies.set(c)); // keep any cookie changes (e.g. a cleared session)
    return res;
  }
  if (!signedIn && !isPublic) {
    if (isContent) return Response.json({ error: "login required" }, { status: 401, headers: { "Cache-Control": "no-store" } });
    return redirectTo(toLogin());
  }
  if (signedIn && SIGNED_OUT_ONLY.includes(path)) return redirectTo(safeNext(searchParams.get("next"), localize(lang, "/")));

  if (ADMIN_ONLY.includes(path)) {
    let admin = false;
    try {
      const { data } = await supabase.from("profiles").select("role").eq("id", userId!).maybeSingle();
      admin = data?.role === "admin";
    } catch {
      admin = false; // fail closed
    }
    if (!admin) return redirectTo(localize(lang, "/me"));
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }

  // Members-only responses are never shared by a CDN. One that refreshes the session cookie is not
  // stored at all; the rest may be kept by the member's own phone for offline reading.
  if (cookiesChanged) response.headers.set("Cache-Control", "private, no-store");
  else if (signedIn) response.headers.set("Cache-Control", "private, no-cache");
  return response;
}

export const config = {
  // Pages + adhyay content files. Skips API routes (they check the session themselves), Next internals,
  // the service worker and real static files by their extension. Anything else with a dot — e.g.
  // "/en/chapters/2.0" or an ".rsc" request — still goes through the login check.
  matcher: [
    "/((?!api/|_next/|sw\\.js$|icons/|manifest\\.webmanifest$|favicon\\.ico$|apple-icon\\.png$|.*\\.(?:png|jpe?g|gif|svg|ico|webp|avif|woff2?|ttf|otf|txt|xml)$).*)",
  ],
};
