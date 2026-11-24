"use client";

import Link from "next/link";
import { useAppState, useToday } from "@/lib/store";
import { activeStreak } from "@/lib/streak";

export function StreakChip() {
  const { streak } = useAppState();
  const today = useToday();
  const days = today ? activeStreak(streak, today) : 0;

  return (
    <Link
      href="/me"
      aria-label={`${days} din ki streak`}
      className="flex items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 text-sm font-semibold ring-1 ring-white/10"
    >
      <span aria-hidden>🔥</span>
      <span className="tabular-nums">{days}</span>
    </Link>
  );
}
