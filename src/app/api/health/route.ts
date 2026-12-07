import { createClient } from "@supabase/supabase-js";
import { isSupabaseConfigured, SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase/env";

/**
 * GET /api/health → { ok: true } when the site can reach the database (503 otherwise).
 * Used as an uptime check, and once a day by .github/workflows/keep-alive.yml so the free Supabase
 * project isn't paused for inactivity. Reveals nothing but "up" or "down".
 */
export async function GET() {
  const headers = { "Cache-Control": "no-store" };
  if (!isSupabaseConfigured) return Response.json({ ok: false }, { status: 503, headers });
  try {
    const db = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data, error } = await db.rpc("health_ping");
    if (error || data !== 1) return Response.json({ ok: false }, { status: 503, headers });
    return Response.json({ ok: true }, { headers });
  } catch {
    return Response.json({ ok: false }, { status: 503, headers });
  }
}
