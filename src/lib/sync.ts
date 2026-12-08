"use client";

import { splitLangPath } from "@/i18n/config";
import { actions, getAppState, onStoreEvent, type Settings, type StoreEvent } from "./store";
import { applyRemote, RemoteProgressSchema, toMergePayload } from "./progress-merge";
import { toDayKey } from "./streak";
import { supabase } from "./supabase/client";

/**
 * Keeps the signed-in person's account in step with this phone.
 *  - On sign-in: merge the phone's progress into the account and take back the union.
 *  - After that: saves, settings and resets are written right away; reads are batched (one call
 *    every ~30 s, or when the app goes to the background) so 10k readers don't mean 10k calls.
 *  - Offline or failed writes are remembered here and retried on the next full sync
 *    (when the app opens, comes back online, or the tab becomes visible again).
 * All writes go through Row Level Security with the user's own session.
 */

const KEY = "gita-scroll:sync:v1";

interface Pending {
  userId: string;
  /** Unsaved while offline: delete these before merging, or the merge would bring them back. */
  removed: string[];
  /** Something failed: run a full sync next time. */
  dirty: boolean;
  settingsDirty: boolean;
  resetPending: boolean;
  /** Settings from the account were already applied on this phone once. */
  settingsPulled: boolean;
}

let userId: string | null = null;
let running: Promise<void> | null = null;
/** Changes made before we knew who is signed in (the first second after a page load). */
let early: StoreEvent[] = [];
let listening = false;
let bufferEarly = true;

/** Reads waiting to be sent in one batch. If they never make it, the next full sync merges them. */
const READ_BATCH_MS = 30_000;
const MAX_BATCH = 200;
let readQueue: { id: string; day: string }[] = [];
let readTimer: ReturnType<typeof setTimeout> | null = null;

/** Send the queued reads now (also used before signing out and when the app is hidden). */
export async function flushReads(): Promise<void> {
  if (readTimer) clearTimeout(readTimer);
  readTimer = null;
  const uid = userId;
  if (!uid || readQueue.length === 0) return;
  const batch = readQueue.slice(0, MAX_BATCH);
  readQueue = readQueue.slice(MAX_BATCH);
  try {
    const { error } = await (await supabase()).rpc("record_reads", { p_reads: batch });
    if (error) throw error;
  } catch {
    update({ dirty: true }); // the next full sync sends them as part of the merge
  }
  if (readQueue.length) void flushReads();
}

function queueRead(id: string, day: string) {
  if (!readQueue.some((r) => r.id === id && r.day === day)) readQueue.push({ id, day });
  readTimer ??= setTimeout(() => void flushReads(), READ_BATCH_MS);
}

function readPending(uid: string): Pending {
  const fresh: Pending = { userId: uid, removed: [], dirty: false, settingsDirty: false, resetPending: false, settingsPulled: false };
  try {
    const p = JSON.parse(localStorage.getItem(KEY) ?? "null") as Pending | null;
    return p && p.userId === uid ? { ...fresh, ...p } : fresh;
  } catch {
    return fresh;
  }
}
function writePending(p: Pending) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    // storage blocked: retries just won't survive a reload
  }
}
function update(patch: Partial<Pending>) {
  if (!userId) return;
  writePending({ ...readPending(userId), ...patch });
}

const SETTINGS_COLUMNS = "show_transliteration, speak_meaning, text_size";
function toRow(s: Settings) {
  return { show_transliteration: s.showTransliteration, speak_meaning: s.speakMeaning, text_size: s.textSize };
}

/** Full two-way sync. Safe to call any time; concurrent calls share one run. */
export function fullSync(): Promise<void> {
  running ??= doFullSync()
    .catch(() => update({ dirty: true })) // offline / server error: try again later
    .finally(() => {
      running = null;
    });
  return running;
}

/** "<user>:<lang>" once the reading language is saved for this page load. */
let languageSaved = "";

async function doFullSync() {
  const uid = userId;
  if (!uid) return;
  const db = await supabase();
  const pending = readPending(uid);

  if (pending.resetPending) {
    const { error } = await db.rpc("reset_my_progress");
    if (error) return update({ dirty: true });
    update({ resetPending: false });
  }

  if (pending.removed.length) {
    const { error } = await db.from("bookmarks").delete().eq("user_id", uid).in("shlok_id", pending.removed);
    if (error) return update({ dirty: true });
    update({ removed: [] });
  }

  const today = toDayKey(new Date());
  const local = getAppState();
  const { data, error } = await db.rpc("merge_progress", toMergePayload(local, today));
  if (userId !== uid) return; // signed out meanwhile
  const remote = RemoteProgressSchema.safeParse(data);
  if (error || !remote.success) return update({ dirty: true });
  actions.applySynced(applyRemote(getAppState(), remote.data, today));

  // The language this member reads in (for the admin's language chart), once per page load.
  const lang = splitLangPath(window.location.pathname).lang;
  if (languageSaved !== `${uid}:${lang}`) {
    const { error: e } = await db.from("user_settings").update({ language: lang }).eq("user_id", uid);
    if (!e) languageSaved = `${uid}:${lang}`;
  }

  // Settings: the account's copy wins once on a new phone; after that this phone's changes are pushed.
  const fresh = readPending(uid);
  if (fresh.settingsDirty || fresh.settingsPulled) {
    if (fresh.settingsDirty) {
      const { error: e } = await db.from("user_settings").update(toRow(getAppState().settings)).eq("user_id", uid);
      if (e) return update({ dirty: true });
    }
  } else {
    const { data: row } = await db.from("user_settings").select(SETTINGS_COLUMNS).eq("user_id", uid).maybeSingle();
    if (row && userId === uid) {
      actions.applySyncedSettings({
        showTransliteration: Boolean(row.show_transliteration),
        speakMeaning: Boolean(row.speak_meaning),
        textSize: row.text_size === "lg" ? "lg" : "md",
      });
    }
  }
  update({ dirty: false, settingsDirty: false, settingsPulled: true });
}

/** Write one change straight away; on failure (error or thrown) remember it for the next full sync. */
async function onEvent(e: StoreEvent) {
  try {
    await writeEvent(e);
  } catch {
    if (e.type === "bookmark" && !e.saved && userId) {
      const p = readPending(userId);
      update({ dirty: true, removed: [...new Set([...p.removed, e.id])] });
    } else if (e.type === "settings") update({ dirty: true, settingsDirty: true });
    else if (e.type === "reset") update({ dirty: true, resetPending: true });
    else update({ dirty: true });
  }
}

async function writeEvent(e: StoreEvent) {
  const uid = userId;
  if (!uid) return;
  const db = await supabase();
  if (e.type === "bookmark") {
    if (e.saved) {
      const p = readPending(uid);
      if (p.removed.includes(e.id)) update({ removed: p.removed.filter((r) => r !== e.id) });
      const { error } = await db.from("bookmarks").upsert({ user_id: uid, shlok_id: e.id }, { onConflict: "user_id,shlok_id", ignoreDuplicates: true });
      if (error) update({ dirty: true });
    } else {
      const { error } = await db.from("bookmarks").delete().eq("user_id", uid).eq("shlok_id", e.id);
      if (error) {
        const p = readPending(uid);
        update({ dirty: true, removed: [...new Set([...p.removed, e.id])] });
      }
    }
  } else if (e.type === "read") {
    queueRead(e.id, e.day);
  } else if (e.type === "settings") {
    const { error } = await db.from("user_settings").update(toRow(e.settings)).eq("user_id", uid);
    update(error ? { dirty: true, settingsDirty: true } : { settingsDirty: false });
  } else if (e.type === "reset") {
    const { error } = await db.rpc("reset_my_progress");
    if (error) update({ dirty: true, resetPending: true });
  }
}

function retryIfNeeded() {
  if (userId && readPending(userId).dirty && navigator.onLine) void fullSync();
}
function onVisible() {
  if (document.visibilityState === "visible") retryIfNeeded();
  else void flushReads(); // app switched away or tab hidden: send what's queued
}

/**
 * Listen to the store from page load. Until the login check finishes, changes are kept, so an
 * "unsave" in the first second isn't undone by the merge that follows.
 */
export function listenForChanges() {
  if (listening) return;
  listening = true;
  onStoreEvent((e) => {
    if (userId) void onEvent(e);
    else if (bufferEarly) early.push(e);
  });
}

/** Start syncing for this user (called once a session is known). */
export function startSync(uid: string) {
  if (userId === uid) return;
  stopSync();
  userId = uid;
  bufferEarly = false;
  // Fold early changes into what the full sync sends; the rest is already in the phone's state.
  const p = readPending(uid);
  const removed = new Set(p.removed);
  let { settingsDirty, resetPending } = p;
  for (const e of early) {
    if (e.type === "bookmark") {
      if (e.saved) removed.delete(e.id);
      else removed.add(e.id);
    } else if (e.type === "settings") settingsDirty = true;
    else if (e.type === "reset") resetPending = true;
  }
  early = [];
  writePending({ ...p, removed: [...removed], settingsDirty, resetPending });
  window.addEventListener("online", retryIfNeeded);
  document.addEventListener("visibilitychange", onVisible);
  void fullSync();
}

export function stopSync() {
  if (readTimer) clearTimeout(readTimer);
  readTimer = null;
  readQueue = [];
  userId = null;
  window.removeEventListener("online", retryIfNeeded);
  document.removeEventListener("visibilitychange", onVisible);
}

/** Nobody is signed in: early changes stay on the phone only. */
export function noAccount() {
  bufferEarly = false;
  early = [];
}

/** On sign-out: drop this account's pending changes from the phone. */
export function forgetSyncState() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // ignore
  }
}
