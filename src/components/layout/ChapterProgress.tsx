"use client";

import { useAppState } from "@/lib/store";

export function ChapterProgress({ chapter, total }: { chapter: number; total: number }) {
  const { readIds } = useAppState();
  const prefix = `${chapter}.`;
  const read = readIds.filter((id) => id.startsWith(prefix)).length;
  const pct = Math.round((read / total) * 100);

  return (
    <span className="mt-2 flex items-center gap-2">
      <span
        className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10"
        role="progressbar"
        aria-valuenow={read}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-label={`Adhyay ${chapter} progress`}
      >
        <span className="block h-full rounded-full bg-saffron" style={{ width: `${pct}%` }} />
      </span>
      <span className="text-[11px] tabular-nums text-cream/55">
        {read}/{total}
      </span>
    </span>
  );
}
