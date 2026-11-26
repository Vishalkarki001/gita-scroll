import type { EmailOtpType } from "@supabase/supabase-js";
import type { NextRequest } from "next/server";
import { localize, splitLangPath } from "@/i18n/config";
import { safeNext } from "@/lib/supabase/env";
import { createSupabaseServer } from "@/lib/supabase/server";

const OTP_TYPES: readonly EmailOtpType[] = ["signup", "invite", "magiclink", "recovery", "email_change", "email"];

/**
 * Where Supabase sends people back to after:
 *  - "Continue with Google"          → ?code=…                     (PKCE)
 *  - the sign-up confirmation email  → ?token_hash=…&type=email    (or ?code=…)
 *  - the reset-password email        → ?token_hash=…&type=recovery (or ?code=…)
 * We turn that into a session cookie and continue to `next` (same-site only, in the right language).
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const rawType = searchParams.get("type");
  const type = OTP_TYPES.find((t) => t === rawType) ?? null;

  let next = safeNext(searchParams.get("next"));
  const { lang } = splitLangPath(next);
  if (type === "recovery") next = localize(lang, "/reset-password");

  const supabase = await createSupabaseServer();
  let error: string | null = searchParams.get("error_description");

  if (!error && code) {
    const res = await supabase.auth.exchangeCodeForSession(code);
    error = res.error?.message ?? null;
  } else if (!error && tokenHash && type) {
    const res = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    error = res.error?.message ?? null;
  } else if (!error) {
    error = "missing";
  }

  // Only a short code in the address: the login page shows its own sentence in the right language.
  if (error) return go(localize(lang, "/login?error=link"));
  return go(next);
}

/**
 * Relative redirect: the browser resolves it against the address it used, so the host is always
 * right (a forged Host header can't redirect elsewhere). Session cookies set above go along.
 */
function go(path: string) {
  return new Response(null, { status: 303, headers: { Location: path, "Cache-Control": "no-store" } });
}
