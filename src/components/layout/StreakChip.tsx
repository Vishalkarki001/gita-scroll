"use client";

import Link from "next/link";
import { useAppState, useToday } from "@/lib/store";
import { activeStreak } from "@/lib/streak";
import { Diya } from "@/components/ui/Brand";

/** The diya stays lit while the streak is alive. */
export function StreakChip() {
  const { streak } = useAppState();
  const today = useToday();
  const days = today ? activeStreak(streak, today) : 0;

  return (
    <Link
      href="/me"
      aria-label={`${days} din ki streak`}
      className="flex items-center gap-1 rounded-full border border-line bg-surface/80 py-1 pr-3 pl-2 text-sm font-semibold backdrop-blur-sm"
    >
      <Diya size={18} lit={days > 0} />
      <span className="tabular-nums">{days}</span>
    </Link>
  );
}
