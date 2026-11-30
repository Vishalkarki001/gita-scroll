"use client";

import { Share, SquarePlus } from "lucide-react";
import { useI18n } from "@/i18n/client";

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

/** iPhone Safari has no install button: "1. Share  2. Add to Home Screen". */
export function IosSteps() {
  const { t } = useI18n();
  return (
    <ol className="space-y-2 text-sm">
      <li className="flex items-center gap-2">
        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-surface-2 text-xs font-bold">1</span>
        <WithIcon text={t.install.iosStep1} icon={<Share size={16} className="text-accent" aria-hidden />} />
      </li>
      <li className="flex items-center gap-2">
        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-surface-2 text-xs font-bold">2</span>
        <WithIcon text={t.install.iosStep2} icon={<SquarePlus size={16} className="text-accent" aria-hidden />} />
      </li>
    </ol>
  );
}
