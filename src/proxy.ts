import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { LANG_COOKIE, localize, sameSitePath, splitLangPath } from "@/i18n/config";
import { isSupabaseConfigured, safeNext, SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase/env";

/**
 * Runs before every page request (Next.js 16 "Proxy", formerly Middleware).
 *
 * 1. Language routing
 *    - /en/… and /hi/… are served as they are.
 *    - Plain URLs are Hinglish: rewritten to the hidden /hl/… segment (the URL stays clean).
 *      If someone picked English or Hindi earlier (cookie), a plain URL redirects to their language.
 *    - /hl/… typed by hand redirects to the clean URL.
 *
 * 2. Authentication (the server's front door)
 *    - When the browser carries a Supabase session, the JWT is verified (signature + expiry) and
 *      refreshed here, and the response is marked private so no cache ever shares it.
 *    - Pages that need an account (/reset-password, /admin) send signed-out visitors to the login
 *      page; /login sends signed-in people on to their profile.
 *    - /admin is for admins only: the role is read from the database with the user's own session,
 *      and everyone else is sent back to their profile. (The admin functions check again.)
 *    Reading the Gita never needs an account, so anonymous visitors skip all of this.
 *    The data itself is protected separately by Row Level Security in the database, so even a
 *    request that skips this page entirely can only ever reach the signed-in user's own rows.
 */

/** Pages only reachable when signed in (path without the language prefix). */
const SIGNED_IN_ONLY = ["/reset-password", "/admin"];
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
  if (searchParams.has("code") || searchParams.has("token_hash")) {
    const url = request.nextUrl.clone();
    url.pathname = "/api/auth/callback";
    if (!url.searchParams.has("next")) url.searchParams.set("next", sameSitePath(pathname));
    return NextResponse.redirect(url, 307);
  }

  // ---- 1. language ----
  if (first === "hl") {
    const clean = sameSitePath(pathname.slice(3));
    return NextResponse.redirect(new URL(`${clean}${search}`, request.url), 308);
  }
  if (first !== "en" && first !== "hi") {
    const preferred = request.cookies.get(LANG_COOKIE)?.value;
    if (preferred === "en" || preferred === "hi") {
      const path = sameSitePath(pathname);
      const target = path === "/" ? `/${preferred}` : `/${preferred}${path}`;
      return NextResponse.redirect(new URL(`${target}${search}`, request.url), 307);
    }
  }
  // Hinglish pages are served from the hidden /hl segment.
  const rewriteTo = first === "en" || first === "hi" ? null : new URL(`/hl${pathname === "/" ? "" : pathname}${search}`, request.url);
  const pass = () => (rewriteTo ? NextResponse.rewrite(rewriteTo, { request }) : NextResponse.next({ request }));

  // ---- 2. authentication ----
  const { lang, path } = splitLangPath(pathname);
  const guarded = SIGNED_IN_ONLY.includes(path) || SIGNED_OUT_ONLY.includes(path);
  const withSession = hasSessionCookie(request);
  if (!isSupabaseConfigured || (!guarded && !withSession)) return pass();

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

  if (!signedIn && SIGNED_IN_ONLY.includes(path)) return redirectTo(localize(lang, "/login?error=link"));
  if (signedIn && SIGNED_OUT_ONLY.includes(path)) return redirectTo(safeNext(searchParams.get("next"), localize(lang, "/me")));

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

  // A response that carries (or refreshes) someone's session must never be cached for anyone else.
  if (withSession || cookiesChanged) response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  // Pages only: skip API, content files, Next internals, the service worker and any file with an extension.
  matcher: ["/((?!api|content|_next|sw\\.js|icons|manifest\\.webmanifest|.*\\..*).*)"],
};
