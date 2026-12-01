"use client";

import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";
import { toast } from "sonner";
import { promptInstall, useInstall } from "@/lib/install";
import { useI18n } from "@/i18n/client";
import { useRoutePath } from "@/lib/route-path";
import { Diya } from "@/components/ui/Brand";
import { IosSteps } from "./IosSteps";

const DISMISS_KEY = "gita-scroll:install-popup";
const QUIET_DAYS = 14;
const DELAY_MS = 4000;

function recentlyDismissed(): boolean {
  try {
    const at = Number(localStorage.getItem(DISMISS_KEY) ?? 0);
    return Date.now() - at < QUIET_DAYS * 86_400_000;
  } catch {
    return false;
  }
}

/**
 * The "Install Gita Scroll" popup: slides up a few seconds after a page opens when this device can
 * install the app (one tap on Android / Chrome / Edge, or the Share steps on iPhone). "Not now"
 * keeps it away for two weeks; it never shows inside the installed app or on admin pages.
 */
export function InstallBanner() {
  const { canPrompt, ios, installed } = useInstall();
  const { t } = useI18n();
  const route = useRoutePath();
  const [ready, setReady] = useState(false);
  const [closed, setClosed] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setReady(!recentlyDismissed()), DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  if (!ready || closed || installed || !(canPrompt || ios) || route.startsWith("/admin")) return null;

  const dismiss = () => {
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      // storage blocked: hidden for this visit only
    }
    setClosed(true);
  };

  return (
    <aside
      aria-label={t.install.title}
      className="paper fixed inset-x-3 bottom-[calc(var(--nav-h)+env(safe-area-inset-bottom)+0.75rem)] z-40 mx-auto max-w-md rounded-2xl border border-line p-4 shadow-[0_18px_50px_-18px_rgb(0_0_0/0.5)] duration-500 ease-(--ease-spring) animate-in fade-in-0 slide-in-from-bottom-8 md:right-6 md:bottom-6 md:left-auto md:mx-0 md:w-96"
    >
      <button type="button" onClick={dismiss} aria-label={t.common.close} className="absolute top-2.5 right-2.5 grid size-8 place-items-center rounded-full text-muted hover:bg-surface-2 hover:text-ink">
        <X size={16} aria-hidden />
      </button>
      <div className="flex items-start gap-3 pr-7">
        <span className="grid size-12 shrink-0 place-items-center rounded-xl border border-line bg-surface">
          <Diya size={28} />
        </span>
        <div className="min-w-0">
          <p className="font-display text-lg leading-tight">{ios && !canPrompt ? t.install.iosTitle : t.install.title}</p>
          <p className="mt-0.5 text-sm text-muted">{t.install.text}</p>
        </div>
      </div>
      {canPrompt ? (
        <div className="mt-4 flex gap-2">
          <button type="button" onClick={dismiss} className="press h-10 flex-1 rounded-full border border-line text-sm font-semibold hover:bg-surface-2">
            {t.install.later}
          </button>
          <button
            type="button"
            onClick={async () => {
              const yes = await promptInstall();
              setClosed(true);
              if (yes) toast.success(t.install.done);
            }}
            className="press flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-accent text-sm font-semibold text-on-accent"
          >
            <Download size={15} aria-hidden /> {t.install.button}
          </button>
        </div>
      ) : (
        <div className="mt-4">
          <IosSteps />
        </div>
      )}
    </aside>
  );
}
