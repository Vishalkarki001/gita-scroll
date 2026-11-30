"use client";

import { useSyncExternalStore } from "react";

/**
 * "Install app" support (same approach as RepUp).
 *
 * Chrome/Edge/Samsung Internet (Android) and desktop Chrome fire `beforeinstallprompt` once the
 * site is installable — usually right after the page loads. We catch it as early as possible
 * (this module is imported by the root layout) and keep it, so any "Install" button can open the
 * browser's install dialog later. iPhone Safari has no such event: there we show the
 * "Share → Add to Home Screen" steps instead.
 */
type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export type InstallState = {
  /** Already running as the installed app (opened from the home screen). */
  installed: boolean;
  /** One-tap install is available (Android / desktop Chrome / Edge). */
  canPrompt: boolean;
  /** iPhone / iPad: install by hand from Safari's Share menu. */
  ios: boolean;
};

let deferred: InstallPromptEvent | null = null;
let justInstalled = false;
let cached: InstallState | null = null;
const listeners = new Set<() => void>();
const emit = () => {
  cached = null;
  listeners.forEach((l) => l());
};

function isStandalone() {
  return window.matchMedia?.("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

function isIOS() {
  const ua = navigator.userAgent;
  // iPadOS reports itself as a Mac with touch.
  return /iPhone|iPad|iPod/.test(ua) || (ua.includes("Macintosh") && navigator.maxTouchPoints > 1);
}

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault(); // we show our own button / popup
    deferred = e as InstallPromptEvent;
    emit();
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    justInstalled = true;
    emit();
  });
}

const SERVER: InstallState = { installed: false, canPrompt: false, ios: false };

function snapshot(): InstallState {
  if (!cached) {
    const installed = justInstalled || isStandalone();
    cached = { installed, canPrompt: !installed && !!deferred, ios: !installed && isIOS() };
  }
  return cached;
}

export function useInstall(): InstallState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    snapshot,
    () => SERVER,
  );
}

/** Opens the browser's install dialog. Resolves true when the person said yes. */
export async function promptInstall(): Promise<boolean> {
  const ev = deferred;
  if (!ev) return false;
  deferred = null; // the event can only be used once
  emit();
  await ev.prompt();
  const { outcome } = await ev.userChoice;
  return outcome === "accepted";
}
