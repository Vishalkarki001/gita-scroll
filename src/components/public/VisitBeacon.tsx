"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const KEY = "gita-scroll:visit-from";
/** The last view sent, so one page opening is never counted twice. */
let last = { path: "", at: 0 };

/**
 * Counts a view of this public page for the admin "Visitors" section (see /api/v). Where the visitor
 * came from is remembered for the rest of their visit (this tab only), so moving between our own
 * pages keeps "Google" or "WhatsApp" instead of turning into "Direct". No cookies.
 */
export function VisitBeacon() {
  const path = usePathname();

  useEffect(() => {
    if (!path || navigator.webdriver) return; // test browsers and bots
    if (last.path === path && Date.now() - last.at < 2000) return;
    last = { path, at: Date.now() };
    let from: { r: string; f: string } | null = null;
    try {
      const saved = sessionStorage.getItem(KEY);
      if (saved) from = JSON.parse(saved);
    } catch {
      // private mode
    }
    if (!from) {
      const q = new URLSearchParams(window.location.search);
      from = { r: document.referrer.slice(0, 500), f: (q.get("from") || q.get("utm_source") || q.get("ref") || "").slice(0, 40) };
      try {
        sessionStorage.setItem(KEY, JSON.stringify(from));
      } catch {
        // private mode
      }
    }
    const body = JSON.stringify({ p: path, ...from });
    try {
      if (navigator.sendBeacon?.("/api/v", new Blob([body], { type: "application/json" }))) return;
    } catch {
      // fall back to fetch
    }
    fetch("/api/v", { method: "POST", body, keepalive: true, headers: { "Content-Type": "application/json" } }).catch(() => {});
  }, [path]);

  return null;
}
