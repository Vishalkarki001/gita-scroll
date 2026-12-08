"use client";

import type { SupabaseClient, User } from "@supabase/supabase-js";
import { useSyncExternalStore } from "react";
import { actions } from "./store";
import { flushReads, forgetSyncState, listenForChanges, noAccount, startSync, stopSync } from "./sync";
import { hasSessionCookie, supabase } from "./supabase/client";
import { isSupabaseConfigured } from "./supabase/env";
import { isPublicPath } from "./auth-routes";
import { localize, splitLangPath } from "@/i18n/config";
import { checkPhoto, cleanName, type FormError } from "./auth-validation";

/** Who is signed in. Name and photo come from the `profiles` row (editable in the app). */
export interface Account {
  id: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
  /** "email" or "google" — only email accounts have a password to change. */
  provider: string;
  /** Shown only to unlock the admin link; every admin action is checked again in the database. */
  isAdmin: boolean;
}

export type AccountState = { status: "loading" } | { status: "signedOut" } | { status: "signedIn"; account: Account };

let state: AccountState = { status: "loading" };
const listeners = new Set<() => void>();
const LOADING: AccountState = { status: "loading" };

function set(next: AccountState) {
  state = next;
  for (const l of listeners) l();
}

export function useAccount(): AccountState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
    () => LOADING,
  );
}

function fromUser(user: User): Account {
  const meta = user.user_metadata ?? {};
  return {
    id: user.id,
    email: user.email ?? "",
    name: (meta.full_name as string) || (meta.name as string) || null,
    avatarUrl: (meta.avatar_url as string) || (meta.picture as string) || null,
    provider: (user.app_metadata?.provider as string) ?? "email",
    isAdmin: false,
  };
}

/** Whose profile is being loaded right now (getUser and the SIGNED_IN event can both arrive). */
let loadingFor: string | null = null;

async function onSignedIn(user: User) {
  if (loadingFor === user.id) return;
  loadingFor = user.id;
  const current = state.status === "signedIn" ? state.account : null;
  set({ status: "signedIn", account: current?.id === user.id ? current : fromUser(user) });
  startSync(user.id);

  // The profile row is the source of truth for name + photo; note "last seen" while we're here.
  try {
    const db = await supabase();
    const { data } = await db.from("profiles").select("full_name, avatar_url, role").eq("id", user.id).maybeSingle();
    if (data && state.status === "signedIn" && state.account.id === user.id) {
      set({
        status: "signedIn",
        account: { ...state.account, name: data.full_name ?? state.account.name, avatarUrl: data.avatar_url ?? null, isAdmin: data.role === "admin" },
      });
    }
    await db.from("profiles").update({ last_seen_at: new Date().toISOString() }).eq("id", user.id);
  } catch {
    // Offline: the login details from the session are shown until the next load.
  }
}

function onSignedOut() {
  loadingFor = null;
  stopSync();
  noAccount();
  set({ status: "signedOut" });
  goToLogin();
}

/**
 * The app is members-only. The proxy already turns signed-out requests away; this covers a session
 * that ends while a page is open (expired, revoked, signed out in another tab).
 */
function goToLogin() {
  if (leaving || !isSupabaseConfigured || !navigator.onLine) return; // offline: the server can't be asked anyway
  const { lang, path } = splitLangPath(window.location.pathname);
  // "/" is the public landing page for signed-out visitors (the proxy decides), so never leave it.
  if (path === "/" || isPublicPath(path) || path === "/reset-password") return;
  const next = path === "/" ? "" : `?next=${encodeURIComponent(window.location.pathname + window.location.search)}`;
  window.location.replace(localize(lang, "/login") + next);
}

/** Set while signOut() runs: it picks the next page itself. */
let leaving = false;

/** Offline copies of members-only pages and content leave the phone with the account. */
async function clearOfflineCopies() {
  if (!("caches" in window)) return;
  const keys = await caches.keys();
  await Promise.all(keys.filter((k) => k.startsWith("gita-pages-") || k.startsWith("gita-content-")).map((k) => caches.delete(k)));
}

let started = false;

/** Called once when the app loads (see AccountBoot). */
export function initAccount() {
  if (started) return;
  started = true;
  if (!isSupabaseConfigured) return onSignedOut();
  listenForChanges();
  // No session cookie: nobody is signed in in this browser (signing in always reloads the page),
  // so don't even download the login library.
  if (!hasSessionCookie()) return onSignedOut();
  void supabase()
    .then(watchSession)
    .catch(() => onSignedOut());
}

function watchSession({ auth }: SupabaseClient) {
  // getUser asks the server, so a revoked session isn't trusted. Offline, fall back to the saved session.
  void auth
    .getUser()
    .then(async ({ data, error }) => {
      if (data.user) return void onSignedIn(data.user);
      if (error && !navigator.onLine) {
        const { data: s } = await auth.getSession();
        if (s.session?.user) return void onSignedIn(s.session.user);
      }
      onSignedOut();
    })
    .catch(() => onSignedOut());

  auth.onAuthStateChange((event, session) => {
    if (event === "SIGNED_OUT" || !session?.user) {
      if (state.status !== "loading" || event === "SIGNED_OUT") onSignedOut();
      return;
    }
    if (event === "SIGNED_IN" && (state.status !== "signedIn" || state.account.id !== session.user.id)) void onSignedIn(session.user);
    if (event === "USER_UPDATED" && state.status === "signedIn") {
      set({ status: "signedIn", account: { ...state.account, email: session.user.email ?? state.account.email } });
    }
  });
}

/** Sign out: this account's progress leaves the phone (shared phones stay private). */
export async function signOut(goTo: string): Promise<void> {
  leaving = true;
  await flushReads().catch(() => undefined); // queued reads go to the account first
  stopSync();
  forgetSyncState();
  actions.forgetProgress();
  try {
    await (await supabase()).auth.signOut({ scope: "local" });
  } catch {
    // "local" sign-out clears this device's session even when the network call fails.
  }
  await clearOfflineCopies().catch(() => undefined);
  window.location.assign(goTo);
}

const AVATAR_BUCKET = "avatars";
const AVATAR_SIZE = 256;

/** Crop to a centred square and shrink to 256×256 so uploads are tiny (a few KB). */
async function squareImage(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const side = Math.min(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = AVATAR_SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  ctx.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, AVATAR_SIZE, AVATAR_SIZE);
  bitmap.close();
  const toBlob = (type: string) => new Promise<Blob | null>((res) => canvas.toBlob(res, type, 0.85));
  // WebP where supported (smaller), JPEG otherwise (older Safari can't encode WebP).
  const webp = await toBlob("image/webp");
  const blob = webp && webp.type === "image/webp" ? webp : await toBlob("image/jpeg");
  if (!blob) throw new Error("encode");
  return blob;
}

/** Delete every file in the user's photo folder except `keep`. */
async function cleanAvatarFolder(uid: string, keep?: string) {
  const storage = (await supabase()).storage.from(AVATAR_BUCKET);
  const { data } = await storage.list(uid);
  const old = (data ?? []).map((f) => `${uid}/${f.name}`).filter((p) => p !== keep);
  if (old.length) await storage.remove(old);
}

export type ProfileError = FormError | "photoRead" | "upload" | "save" | "signedOut";

/**
 * Save the profile. `photo`: a File to upload, null to remove the photo, undefined to keep it.
 * Returns an error key, or null when saved.
 */
export async function updateProfile(name: string, photo: File | null | undefined): Promise<ProfileError | null> {
  try {
    return await saveProfile(name, photo);
  } catch {
    return "save";
  }
}

async function saveProfile(name: string, photo: File | null | undefined): Promise<ProfileError | null> {
  if (state.status !== "signedIn") return "signedOut";
  const account = state.account;
  const uid = account.id;
  const db = await supabase();
  let avatarUrl = account.avatarUrl;

  if (photo) {
    const bad = checkPhoto(photo);
    if (bad) return bad;
    let blob: Blob;
    try {
      blob = await squareImage(photo);
    } catch {
      return "photoRead";
    }
    const path = `${uid}/avatar-${Date.now()}.${blob.type === "image/webp" ? "webp" : "jpg"}`;
    const { error } = await db.storage.from(AVATAR_BUCKET).upload(path, blob, { contentType: blob.type, cacheControl: "31536000", upsert: false });
    if (error) return "upload";
    avatarUrl = db.storage.from(AVATAR_BUCKET).getPublicUrl(path).data.publicUrl;
    await cleanAvatarFolder(uid, path).catch(() => undefined);
  } else if (photo === null) {
    await cleanAvatarFolder(uid).catch(() => undefined);
    avatarUrl = null;
  }

  const fullName = cleanName(name);
  const { error } = await db.from("profiles").update({ full_name: fullName, avatar_url: avatarUrl }).eq("id", uid);
  if (error) return "save";
  // Keep the login metadata in step, so the right name/photo shows before the profile loads.
  await db.auth.updateUser({ data: { full_name: fullName, avatar_url: avatarUrl } });
  set({ status: "signedIn", account: { ...account, name: fullName, avatarUrl } });
  return null;
}

/**
 * Change password. The current password is checked first, so someone holding an unlocked phone
 * can't lock the owner out. Returns "wrongPassword", another error key, or null.
 */
export async function changePassword(current: string, next: string): Promise<"wrongPassword" | "save" | "signedOut" | null> {
  if (state.status !== "signedIn") return "signedOut";
  try {
    const db = await supabase();
    const check = await db.auth.signInWithPassword({ email: state.account.email, password: current });
    if (check.error) return check.error.code === "invalid_credentials" ? "wrongPassword" : "save";
    const { error } = await db.auth.updateUser({ password: next });
    return error ? "save" : null;
  } catch {
    return "save";
  }
}

/** Set a new password after the reset email (the link signed the person in). */
export async function setNewPassword(next: string): Promise<"noSession" | "save" | null> {
  try {
    const db = await supabase();
    const { data } = await db.auth.getUser();
    if (!data.user) return "noSession";
    const { error } = await db.auth.updateUser({ password: next });
    return error ? "save" : null;
  } catch {
    return "save";
  }
}

/** Permanently delete the account and all its data (database cascade + photos), then sign out. */
export async function deleteAccount(goTo: string): Promise<"save" | "signedOut" | null> {
  if (state.status !== "signedIn") return "signedOut";
  const uid = state.account.id;
  try {
    // Photos live in Storage, outside the database cascade: remove them first.
    await cleanAvatarFolder(uid).catch(() => undefined);
    const { error } = await (await supabase()).rpc("delete_my_account");
    if (error) return "save";
  } catch {
    return "save";
  }
  await signOut(goTo);
  return null;
}
