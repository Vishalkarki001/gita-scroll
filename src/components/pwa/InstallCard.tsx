"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Download, Share, SquarePlus, X } from "lucide-react";
import { Diya } from "@/components/ui/Brand";
import { useI18n } from "@/i18n/client";

/** Chrome/Android's install event (not in TS's DOM lib yet). */
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

/** Renders "text {icon} text" with the icon in place of the placeholder. */
function WithIcon({ text, icon }: { text: string; icon: React.ReactNode }) {
  const [before, after = ""] = text.split("{icon}");
  return (
    <span className="flex flex-wrap items-center gap-1">
      {before}
      {icon}
      {after}
    </span>
  );
}

const DISMISS_KEY = "gita-scroll:install-dismissed";
const noop = () => () => {};

function useIsStandalone() {
  return useSyncExternalStore(
    noop,
    () => window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true,
    () => true, // hide during prerender
  );
}

function useIsIOS() {
  return useSyncExternalStore(
    noop,
    () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1),
    () => false,
  );
}

function useDismissed() {
  return useSyncExternalStore(
    noop,
    () => localStorage.getItem(DISMISS_KEY) === "1",
    () => true,
  );
}

/**
 * "Install the app" card. Android/Chrome: native install prompt.
 * iPhone: Safari has no prompt, so we show the 2-step "Share → Add to Home Screen" instructions.
 */
export function InstallCard() {
  const standalone = useIsStandalone();
  const ios = useIsIOS();
  const dismissedStored = useDismissed();
  const [dismissed, setDismissed] = useState(false);
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const { t } = useI18n();

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => setDeferred(null);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (standalone || dismissed || dismissedStored || (!deferred && !ios)) return null;

  function dismiss() {
    localStorage.setItem(DISMISS_KEY, "1");
    setDismissed(true);
  }

  async function install() {
    if (!deferred) return;
    await deferred.prompt();
    await deferred.userChoice;
    setDeferred(null);
  }

  return (
    <section className="fade-up relative rounded-xl border border-accent/30 bg-accent-soft/60 p-4">
      <button type="button" onClick={dismiss} aria-label={t.common.close} className="absolute top-2 right-2 rounded-full p-1.5 text-muted hover:bg-surface">
        <X size={16} aria-hidden />
      </button>
      <div className="flex items-start gap-3 pr-6">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-surface">
          <Diya size={26} />
        </span>
        <div className="min-w-0">
          <h2 className="font-display text-lg leading-tight">{t.install.title}</h2>
          <p className="mt-0.5 text-sm text-muted">{t.install.text}</p>
        </div>
      </div>

      {deferred ? (
        <button
          type="button"
          onClick={install}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-accent py-2.5 text-sm font-semibold text-on-accent"
        >
          <Download size={16} aria-hidden /> {t.install.button}
        </button>
      ) : (
        <ol className="mt-4 space-y-2 text-sm">
          <li className="flex items-center gap-2">
            <span className="grid size-6 place-items-center rounded-full bg-surface text-xs font-bold">1</span>
            <WithIcon text={t.install.iosStep1} icon={<Share size={16} className="text-accent" aria-hidden />} />
          </li>
          <li className="flex items-center gap-2">
            <span className="grid size-6 place-items-center rounded-full bg-surface text-xs font-bold">2</span>
            <WithIcon text={t.install.iosStep2} icon={<SquarePlus size={16} className="text-accent" aria-hidden />} />
          </li>
        </ol>
      )}
    </section>
  );
}
