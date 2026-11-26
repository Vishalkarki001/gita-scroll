"use client";

import { useEffect, type CSSProperties } from "react";
import { Toaster as Sonner, type ToasterProps } from "sonner";
import { CircleCheck, Info, Loader2, OctagonX, TriangleAlert } from "lucide-react";
import { useThemePref } from "@/lib/theme";
import { showFlash } from "@/lib/flash";

/** shadcn/ui Toaster (Sonner), in the app's own colours and light/dark theme. */
export function Toaster(props: ToasterProps) {
  const pref = useThemePref();
  useEffect(() => showFlash(), []);
  return (
    <Sonner
      // "system" is resolved by Sonner in the browser (no window access on the server)
      theme={pref}
      position="top-center"
      className="toaster group"
      closeButton
      icons={{
        success: <CircleCheck className="size-4 text-accent" />,
        info: <Info className="size-4" />,
        warning: <TriangleAlert className="size-4" />,
        error: <OctagonX className="size-4 text-accent" />,
        loading: <Loader2 className="size-4 animate-spin" />,
      }}
      style={
        {
          "--normal-bg": "var(--surface)",
          "--normal-text": "var(--ink)",
          "--normal-border": "var(--line)",
          "--border-radius": "12px",
          fontFamily: "var(--font-mukta)",
        } as CSSProperties
      }
      {...props}
    />
  );
}
