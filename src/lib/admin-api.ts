"use client";

import { supabase } from "./supabase/client";

/**
 * Admin data + actions. Every call goes to a database function that checks "is this person an
 * admin?" itself (supabase/migrations/*_admin_panel.sql), so nothing here grants access on its own.
 * All calls return { data, error } and never throw.
 */

export interface AdminUser {
  id: string;
  email: string | null;
  full_name: string | null;
  avatar_url: string | null;
  provider: string;
  role: "user" | "admin";
  blocked: boolean;
  language: string | null;
  created_at: string;
  last_sign_in_at: string | null;
  last_seen_at: string | null;
  email_confirmed: boolean;
  shloks_read: number;
  saved: number;
  reading_days: number;
  last_read_day: string | null;
  best_streak: number;
  logins: number;
}

export interface AdminStats {
  users: number;
  new_7d: number;
  active_today: number;
  active_7d: number;
  logins_7d: number;
  admins: number;
  blocked: number;
  shloks_read: number;
  saved: number;
  readers_7d: number;
  languages: Record<string, number>;
  daily: { day: string; signups: number; logins: number; readers: number; shloks: number }[];
}

export interface AdminActivity {
  at: string;
  kind: "signup" | "login" | "reading" | "admin";
  user_id: string | null;
  user_email: string | null;
  user_name: string | null;
  detail: string | null;
}

export interface AdminVisitors {
  days: number;
  visitors: number;
  views: number;
  login_visitors: number;
  signups: number;
  active_signups: number;
  daily: { day: string; visitors: number; views: number }[];
  sources: { name: string; visitors: number }[];
  countries: { code: string | null; visitors: number }[];
  pages: { path: string; views: number; visitors: number }[];
  devices: { name: string; visitors: number }[];
}
export interface AdminLogin {
  at: string;
  provider: string | null;
  device: string | null;
}

type Result<T> = { data: T; error: null } | { data: null; error: string };

async function call<T>(fn: string, args?: Record<string, unknown>): Promise<Result<T>> {
  try {
    const { data, error } = await (await supabase()).rpc(fn, args);
    if (error) return { data: null, error: error.message };
    return { data: data as T, error: null };
  } catch (e) {
    return { data: null, error: e instanceof Error ? e.message : "network" };
  }
}

export const adminApi = {
  isAdmin: () => call<boolean>("is_admin"),
  stats: () => call<AdminStats>("admin_stats"),
  users: () => call<AdminUser[]>("admin_users"),
  activity: (limit = 80) => call<AdminActivity[]>("admin_activity", { p_limit: limit }),
  visitors: (days = 7) => call<AdminVisitors>("admin_visitors", { p_days: days }),
  logins: (user: string) => call<AdminLogin[]>("admin_user_logins", { p_user: user, p_limit: 20 }),
  setRole: (user: string, role: "user" | "admin") => call<null>("admin_set_role", { p_user: user, p_role: role }),
  setBlocked: (user: string, blocked: boolean) => call<null>("admin_set_blocked", { p_user: user, p_blocked: blocked }),
  setName: (user: string, name: string) => call<null>("admin_set_name", { p_user: user, p_name: name }),
  deleteUser: (user: string, confirmEmail: string) => call<null>("admin_delete_user", { p_user: user, p_confirm_email: confirmEmail }),

  /** Sends Supabase's reset email to the user and notes it in the audit log. */
  async sendPasswordReset(user: AdminUser): Promise<Result<null>> {
    if (!user.email) return { data: null, error: "no email" };
    try {
      const redirectTo = `${window.location.origin}/api/auth/callback?next=${encodeURIComponent("/reset-password")}`;
      const { error } = await (await supabase()).auth.resetPasswordForEmail(user.email, { redirectTo });
      if (error) return { data: null, error: error.message };
    } catch (e) {
      return { data: null, error: e instanceof Error ? e.message : "network" };
    }
    return call<null>("admin_log_password_reset", { p_user: user.id });
  },

  /** Removes a deleted user's photos (admins may, by Storage policy). */
  async removePhotos(user: string): Promise<void> {
    try {
      const storage = (await supabase()).storage.from("avatars");
      const { data } = await storage.list(user);
      if (data?.length) await storage.remove(data.map((f) => `${user}/${f.name}`));
    } catch {
      // the account deletion still goes ahead
    }
  },
};
