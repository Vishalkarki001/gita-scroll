/**
 * Validation for the account forms (zod). Each check returns a short error key; the UI shows the
 * sentence for it in the reader's language. The database has its own checks too — this is the
 * friendly first line, not the only one.
 */
import { z } from "zod";

export const MIN_PASSWORD = 12;
/** Supabase hashes passwords with bcrypt, which only reads the first 72 bytes. */
export const MAX_PASSWORD = 72;
export const MAX_NAME = 80;
/** Photos are shrunk in the browser before upload; this guards against huge originals. */
export const MAX_PHOTO_BYTES = 15 * 1024 * 1024;

export type FormError = "email" | "passwordShort" | "passwordWeak" | "passwordLong" | "passwordMismatch" | "name" | "photoType" | "photoSize";

/**
 * Rules for a NEW password (sign-up, reset, change): 12+ characters, a letter, a number and a
 * special character. Supabase enforces length + letters/digits on the server too (dashboard setting).
 * Logging in with an older password is never blocked by these.
 */
export type PasswordRule = "length" | "letter" | "number" | "symbol";
export const PASSWORD_RULES: readonly PasswordRule[] = ["length", "letter", "number", "symbol"];

export function passwordRules(password: string): Record<PasswordRule, boolean> {
  return {
    length: password.length >= MIN_PASSWORD,
    letter: /\p{L}/u.test(password),
    number: /\p{N}/u.test(password),
    symbol: /[^\p{L}\p{N}\s]/u.test(password),
  };
}

/** The rules this password doesn't meet yet (empty = strong enough). */
export function missingPasswordRules(password: string): PasswordRule[] {
  const ok = passwordRules(password);
  return PASSWORD_RULES.filter((r) => !ok[r]);
}

export const emailSchema = z.string().trim().toLowerCase().pipe(z.email());
export const passwordSchema = z
  .string()
  .min(MIN_PASSWORD)
  .refine((p) => new TextEncoder().encode(p).length <= MAX_PASSWORD)
  .refine((p) => missingPasswordRules(p).length === 0);
export const nameSchema = z.string().trim().max(MAX_NAME);

function passwordError(password: string): FormError | null {
  if (new TextEncoder().encode(password).length > MAX_PASSWORD) return "passwordLong";
  if (missingPasswordRules(password).length > 0) return "passwordWeak";
  return null;
}

/** Login only needs something typed; the server says if it's right. */
export function checkLogin(email: string, password: string): FormError | null {
  if (!emailSchema.safeParse(email).success) return "email";
  if (password.length === 0) return "passwordShort";
  return null;
}

export function checkSignup(name: string, email: string, password: string): FormError | null {
  if (!nameSchema.safeParse(name).success) return "name";
  if (!emailSchema.safeParse(email).success) return "email";
  return passwordError(password);
}

export function checkEmail(email: string): FormError | null {
  return emailSchema.safeParse(email).success ? null : "email";
}

export function checkNewPassword(password: string, confirm: string): FormError | null {
  return passwordError(password) ?? (password === confirm ? null : "passwordMismatch");
}

export function checkPhoto(file: { type: string; size: number }): FormError | null {
  if (!file.type.startsWith("image/")) return "photoType";
  if (file.size > MAX_PHOTO_BYTES) return "photoSize";
  return null;
}

/** Normalized values to send (trimmed, lower-case email, empty name → null). */
export function cleanEmail(email: string): string {
  return email.trim().toLowerCase();
}
export function cleanName(name: string): string | null {
  return name.trim().slice(0, MAX_NAME) || null;
}
