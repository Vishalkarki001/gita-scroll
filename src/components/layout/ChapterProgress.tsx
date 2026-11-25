"use client";

import { useAppState } from "@/lib/store";
import { fmt } from "@/i18n/config";
import { useI18n } from "@/i18n/client";

export function ChapterProgress({ chapter, total }: { chapter: number; total: number }) {
  const { readIds } = useAppState();
  const { t } = useI18n();
  const prefix = `${chapter}.`;
  const read = readIds.filter((id) => id.startsWith(prefix)).length;
  const pct = Math.round((read / total) * 100);

  return (
    <span className="mt-2.5 flex items-center gap-2.5">
      <span
        className="h-1 flex-1 overflow-hidden rounded-full bg-surface-2"
        role="progressbar"
        aria-valuenow={read}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-label={fmt(t.chapters.progressAria, { n: chapter })}
      >
        <span className="block h-full rounded-full bg-accent transition-[width] duration-500" style={{ width: `${pct}%` }} />
      </span>
      <span className="text-[11px] font-medium tabular-nums text-muted">{read === 0 ? t.chapters.start : fmt(t.chapters.progress, { read, total })}</span>
    </span>
  );
}
