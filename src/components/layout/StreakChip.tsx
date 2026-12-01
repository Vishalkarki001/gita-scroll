"use client";

import { useState } from "react";
import Link from "next/link";
import { useAppState, useToday } from "@/lib/store";
import { activeStreak } from "@/lib/streak";
import { Diya } from "@/components/ui/Brand";
import { fmt } from "@/i18n/config";
import { useI18n } from "@/i18n/client";

/** The diya stays lit while the streak is alive, and flares each time a shlok is counted. */
export function StreakChip() {
  const { streak, today: todayReads } = useAppState();
  const today = useToday();
  const days = today ? activeStreak(streak, today) : 0;
  const reads = today && todayReads.day === today ? todayReads.ids.length : 0;
  const { t, href } = useI18n();
  // Remember the last count shown (React's "previous value" pattern): the first known count is just
  // the starting point; every rise after that is "just read a shlok" and makes the diya flare.
  const [prev, setPrev] = useState<number | null>(null);
  const [flareKey, setFlareKey] = useState(0);
  if (today && reads !== prev) {
    if (prev !== null && reads > prev) setFlareKey((k) => k + 1);
    setPrev(reads);
  }

  return (
    <Link
      href={href("/me")}
      aria-label={fmt(t.common.streak, { n: days })}
      className="flex items-center gap-1 rounded-full border border-line bg-surface/80 py-1 pr-3 pl-2 text-sm font-semibold backdrop-blur-sm"
    >
      <span key={flareKey} className={flareKey > 0 ? "inline-flex flare" : "inline-flex"}>
        <Diya size={18} lit={days > 0} />
      </span>
      <span className="tabular-nums">{days}</span>
    </Link>
  );
}
