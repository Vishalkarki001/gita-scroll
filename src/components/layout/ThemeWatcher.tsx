"use client";

import { useEffect } from "react";
import { applyTheme, useThemePref } from "@/lib/theme";

/** Keeps <html data-theme> + status-bar colour in sync (e.g. phone switches to dark at night). */
export function ThemeWatcher() {
  const pref = useThemePref();
  useEffect(() => {
    applyTheme(pref);
  }, [pref]);
  return null;
}
