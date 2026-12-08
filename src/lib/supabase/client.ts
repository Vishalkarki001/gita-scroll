"use client";

import type { SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_KEY, SUPABASE_URL } from "./env";

let client: Promise<SupabaseClient> | null = null;

/**
 * Browser Supabase client (one per tab). The session lives in cookies, so the auth callback route
 * can set it after an email link or Google login; the client refreshes it on its own.
 *
 * Loaded on first use, not with the page: the library is the biggest piece of JavaScript in the app,
 * and the public pages (landing, Gita library) never need it for a visitor who isn't signed in.
 */
export function supabase(): Promise<SupabaseClient> {
  client ??= import("@supabase/ssr")
    .then(({ createBrowserClient }) => createBrowserClient(SUPABASE_URL, SUPABASE_KEY))
    .catch((e: unknown) => {
      client = null; // e.g. offline while the file loads: try again next time
      throw e;
    });
  return client;
}

/** True when this browser holds a login session cookie (the same test the proxy makes). */
export function hasSessionCookie(): boolean {
  return document.cookie.split(";").some((c) => {
    const name = c.trim().split("=")[0];
    return name.startsWith("sb-") && name.includes("-auth-token");
  });
}
