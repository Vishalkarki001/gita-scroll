import "server-only";
import { createHash } from "node:crypto";

/**
 * The secret that signs page views for the admin "Visitors" section; the database keeps the same
 * value (private.app_secrets, name 'visits') and only accepts signed views. Derived one-way from
 * ANTHROPIC_API_KEY, which the server already has, so no extra setting is needed; VISITS_SECRET
 * overrides it. sha256 can't be turned back into the API key.
 */
export function visitsSecret(env: Record<string, string | undefined> = process.env): string | null {
  if (env.VISITS_SECRET) return env.VISITS_SECRET;
  const base = env.ANTHROPIC_API_KEY;
  return base ? createHash("sha256").update(`gita-scroll/visits|${base}`).digest("hex") : null;
}
