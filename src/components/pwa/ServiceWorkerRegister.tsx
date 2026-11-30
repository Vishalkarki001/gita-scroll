"use client";

// Catch the browser's install event as early as possible (see src/lib/install.ts).
import "@/lib/install";

import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { useI18n } from "@/i18n/client";

/**
 * Registers /sw.js (production only) and shows a small "naya version" bar when an update
 * is waiting, so users never get stuck on an old cached build.
 */
export function ServiceWorkerRegister() {
  const [waiting, setWaiting] = useState<ServiceWorker | null>(null);
  const { t } = useI18n();

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    let reloading = false;

    navigator.serviceWorker
      .register("/sw.js", { scope: "/", updateViaCache: "none" })
      .then((reg) => {
        if (reg.waiting && navigator.serviceWorker.controller) setWaiting(reg.waiting);
        reg.addEventListener("updatefound", () => {
          const sw = reg.installing;
          sw?.addEventListener("statechange", () => {
            if (sw.state === "installed" && navigator.serviceWorker.controller) setWaiting(sw);
          });
        });
      })
      .catch(() => {
        // Offline support is a bonus — the app works without it.
      });

    const onController = () => {
      if (reloading) return;
      reloading = true;
      window.location.reload();
    };
    navigator.serviceWorker.addEventListener("controllerchange", onController);
    return () => navigator.serviceWorker.removeEventListener("controllerchange", onController);
  }, []);

  if (!waiting) return null;

  return (
    <div role="status" className="fade-up fixed inset-x-0 bottom-[calc(var(--nav-h)+env(safe-area-inset-bottom)+12px)] z-50 mx-auto flex max-w-md justify-center px-4">
      <div className="flex items-center gap-3 rounded-full bg-ink py-2 pr-2 pl-4 text-sm text-surface shadow-lg">
        {t.system.update}
        <button
          type="button"
          onClick={() => waiting.postMessage({ type: "SKIP_WAITING" })}
          className="flex items-center gap-1.5 rounded-full bg-accent px-3 py-1.5 font-semibold text-on-accent"
        >
          <RefreshCw size={14} aria-hidden /> {t.system.refresh}
        </button>
      </div>
    </div>
  );
}
