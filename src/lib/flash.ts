"use client";

import { toast } from "sonner";

/**
 * Toasts that survive a full page load (e.g. "Signed in" after the login page redirects).
 * Saved in sessionStorage and shown once by the Toaster on the next page.
 */
const KEY = "gita-scroll:flash";
type Kind = "success" | "error";

export function flash(kind: Kind, message: string) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ kind, message }));
  } catch {
    toast[kind](message);
  }
}

export function showFlash() {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return;
    sessionStorage.removeItem(KEY);
    const { kind, message } = JSON.parse(raw) as { kind: Kind; message: string };
    if (typeof message === "string" && (kind === "success" || kind === "error")) toast[kind](message);
  } catch {
    // ignore
  }
}
