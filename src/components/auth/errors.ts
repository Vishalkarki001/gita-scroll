import type { AuthError } from "@supabase/supabase-js";
import { missingPasswordRules, type FormError } from "@/lib/auth-validation";
import type { Dict } from "@/i18n/dictionaries";

/** Supabase auth errors → one short sentence in the reader's language. */
export function friendlyAuthError(err: AuthError | Error | null | undefined, t: Dict["auth"]): string {
  if (!err) return t.errGeneric;
  const code = "code" in err ? (err.code as string | undefined) : undefined;
  const msg = err.message.toLowerCase();
  if (code === "invalid_credentials" || msg.includes("invalid login credentials")) return t.errInvalid;
  if (code === "email_not_confirmed" || msg.includes("email not confirmed")) return t.errNotConfirmed;
  if (code === "user_already_exists" || msg.includes("already registered")) return t.errExists;
  if (code === "weak_password" || msg.includes("password should")) return t.errWeak;
  if (code === "over_email_send_rate_limit" || code === "over_request_rate_limit" || msg.includes("rate limit") || msg.includes("only request this after"))
    return t.errRate;
  if (msg.includes("provider is not enabled") || msg.includes("unsupported provider") || (code === "validation_failed" && msg.includes("provider")))
    return t.errGoogleOff;
  if (msg.includes("failed to fetch") || msg.includes("network")) return t.errNetwork;
  return t.errGeneric;
}

/** "Password still needs: at least 12 characters, a number." */
export function weakPasswordText(password: string, t: Dict["auth"]): string {
  const labels = { length: t.ruleLength, letter: t.ruleLetter, number: t.ruleNumber, symbol: t.ruleSymbol };
  const missing = missingPasswordRules(password).map((r) => labels[r]);
  return missing.length ? `${t.errPasswordNeeds} ${missing.join(", ")}.` : t.errWeak;
}

/** Form validation keys (src/lib/auth-validation.ts) → sentences. Pass the password for "passwordWeak". */
export function formErrorText(error: FormError, t: Dict["auth"], a: Dict["account"], password = ""): string {
  switch (error) {
    case "email":
      return t.errEmail;
    case "passwordShort":
      return t.errPasswordShort;
    case "passwordWeak":
      return weakPasswordText(password, t);
    case "passwordLong":
      return t.errPasswordLong;
    case "passwordMismatch":
      return t.errMismatch;
    case "name":
      return t.errName;
    case "photoType":
      return a.errPhotoType;
    case "photoSize":
      return a.errPhotoSize;
  }
}
