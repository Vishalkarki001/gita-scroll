import type { EmailOtpType } from "@supabase/supabase-js";
import type { NextRequest } from "next/server";
import { localize, splitLangPath } from "@/i18n/config";
import { safeNext } from "@/lib/supabase/env";
import { createSupabaseServer } from "@/lib/supabase/server";

const OTP_TYPES: readonly EmailOtpType[] = ["signup", "invite", "magiclink", "recovery", "email_change", "email"];
const TOKEN = /^[A-Za-z0-9_-]{6,200}$/;

/**
 * Where people come back to after:
 *  - "Continue with Google"          → GET ?code=…  (PKCE: only works in the browser that started it)
 *  - an email link (confirm / reset) → GET ?token_hash=…&type=…  → the /confirm page, where the
 *    person presses "Continue" → POST here → verified. Email links never sign anyone in on their
 *    own: a link someone else sent can't silently log you into their account, and mail scanners
 *    that open links can't use up the token.
 * We turn that into a session cookie and continue to `next` (same-site only, in the right language).
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = OTP_TYPES.find((t) => t === searchParams.get("type")) ?? null;
  const next = safeNext(searchParams.get("next"));
  const { lang } = splitLangPath(next);

  if (searchParams.get("error_description")) return go(localize(lang, "/login?error=link"));

  if (tokenHash && type) {
    if (!TOKEN.test(tokenHash)) return go(localize(lang, "/login?error=link"));
    const q = new URLSearchParams({ token_hash: tokenHash, type, next });
    return go(`${localize(lang, "/confirm")}?${q}`);
  }

  if (code) {
    const supabase = await createSupabaseServer();
    const res = await supabase.auth.exchangeCodeForSession(code);
    if (res.error) return go(localize(lang, "/login?error=link"));
    return go(next);
  }
  return go(localize(lang, "/login?error=link"));
}

/** The /confirm page's "Continue" button. Only accepted from our own pages (no cross-site form posts). */
export async function POST(request: NextRequest) {
  const form = await request.formData().catch(() => null);
  const next = safeNext(String(form?.get("next") ?? ""));
  const { lang } = splitLangPath(next);
  if (!fromOurSite(request) || !form) return go(localize(lang, "/login?error=link"));

  const tokenHash = String(form.get("token_hash") ?? "");
  const type = OTP_TYPES.find((t) => t === form.get("type")) ?? null;
  if (!type || !TOKEN.test(tokenHash)) return go(localize(lang, "/login?error=link"));

  const supabase = await createSupabaseServer();
  const res = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
  if (res.error) return go(localize(lang, "/login?error=link"));
  return go(type === "recovery" ? localize(lang, "/reset-password") : next);
}

function fromOurSite(request: NextRequest): boolean {
  const site = request.headers.get("sec-fetch-site");
  if (site) return site === "same-origin";
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}

/**
 * Relative redirect: the browser resolves it against the address it used, so the host is always
 * right (a forged Host header can't redirect elsewhere). Session cookies set above go along.
 */
function go(path: string) {
  return new Response(null, { status: 303, headers: { Location: path, "Cache-Control": "no-store" } });
}
