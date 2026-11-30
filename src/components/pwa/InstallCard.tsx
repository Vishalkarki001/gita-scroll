"use client";

import { Download } from "lucide-react";
import { toast } from "sonner";
import { promptInstall, useInstall } from "@/lib/install";
import { Diya } from "@/components/ui/Brand";
import { useI18n } from "@/i18n/client";
import { IosSteps } from "./IosSteps";

/** "Install the app" card on the Journey page (Android/Chrome: one tap; iPhone: the Share steps). */
export function InstallCard() {
  const { canPrompt, ios, installed } = useInstall();
  const { t } = useI18n();
  if (installed || !(canPrompt || ios)) return null;

  return (
    <section className="fade-up relative rounded-xl border border-accent/30 bg-accent-soft/60 p-4">
      <div className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-surface">
          <Diya size={26} />
        </span>
        <div className="min-w-0">
          <h2 className="font-display text-lg leading-tight">{t.install.title}</h2>
          <p className="mt-0.5 text-sm text-muted">{t.install.text}</p>
        </div>
      </div>
      {canPrompt ? (
        <button
          type="button"
          onClick={async () => {
            if (await promptInstall()) toast.success(t.install.done);
          }}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-accent py-2.5 text-sm font-semibold text-on-accent"
        >
          <Download size={16} aria-hidden /> {t.install.button}
        </button>
      ) : (
        <div className="mt-4">
          <IosSteps />
        </div>
      )}
    </section>
  );
}
