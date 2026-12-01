import { createHmac } from "node:crypto";
import type { NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { isSupabaseConfigured, SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase/env";
import { cleanPath, deviceOf, indiaDay, isBot, sourceOf } from "@/lib/visits";
import { visitsSecret } from "@/lib/visits-secret";

/**
 * POST /api/v { p: path, r: referrer, f: ?from= tag }: counts one view of a public page for the admin
 * "Visitors" section (sent by src/components/public/VisitBeacon.tsx). Nothing that could name a
 * person is stored: no cookie, no IP address, and the visitor code changes every day.
 *
 * The app never has the database master key, so each visit is signed with a secret the server and
 * the database share (private.app_secrets 'visits'); the database only accepts signed visits.
 * The secret is derived one-way from ANTHROPIC_API_KEY (already set on the server), so no extra
 * setting is needed; VISITS_SECRET overrides it. Always answers 204, whatever happened.
 */
const done = () => new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });


export async function POST(request: NextRequest) {
  try {
    const secret = visitsSecret();
    if (!secret || !isSupabaseConfigured) return done();
    const ua = request.headers.get("user-agent") ?? "";
    if (isBot(ua)) return done();
    // Only our own pages count (a page elsewhere can't post views for us).
    const origin = request.headers.get("origin");
    if (origin && new URL(origin).host !== (request.headers.get("host") ?? request.nextUrl.host)) return done();

    const raw = await request.text();
    if (raw.length > 2000) return done();
    const body = JSON.parse(raw) as { p?: unknown; r?: unknown; f?: unknown };
    const path = cleanPath(body.p);
    if (!path) return done();

    const day = indiaDay();
    const ip = request.headers.get("x-real-ip") || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "";
    // One-way, changes daily, keyed with our secret: can't be turned back into an IP.
    const visitor = createHmac("sha256", secret).update(`${day}|${ip}|${ua}`).digest("hex").slice(0, 32);
    const sig = createHmac("sha256", secret).update(`${visitor}|${path}|${day}`).digest("hex");
    const country = (request.headers.get("x-vercel-ip-country") ?? "").toUpperCase();

    const db = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
    const { error } = await db.rpc("log_visit", {
      p_visitor: visitor,
      p_path: path,
      p_source: sourceOf(typeof body.r === "string" ? body.r.slice(0, 500) : "", typeof body.f === "string" ? body.f : "", request.nextUrl.hostname),
      p_country: /^[A-Z]{2}$/.test(country) && country !== "XX" ? country : null,
      p_device: deviceOf(ua),
      p_day: day,
      p_sig: sig,
    });
    if (error) console.error("[visits] not saved:", error.message);
  } catch {
    // a bad request: ignore it
  }
  return done();
}
