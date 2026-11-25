"use client";

import Link from "next/link";
import { useAppState, useToday } from "@/lib/store";
import { activeStreak } from "@/lib/streak";
import { Diya } from "@/components/ui/Brand";
import { fmt } from "@/i18n/config";
import { useI18n } from "@/i18n/client";

/** The diya stays lit while the streak is alive. */
export function StreakChip() {
  const { streak } = useAppState();
  const today = useToday();
  const days = today ? activeStreak(streak, today) : 0;
  const { t, href } = useI18n();

  return (
    <Link
      href={href("/me")}
      aria-label={fmt(t.common.streak, { n: days })}
      className="flex items-center gap-1 rounded-full border border-line bg-surface/80 py-1 pr-3 pl-2 text-sm font-semibold backdrop-blur-sm"
    >
      <Diya size={18} lit={days > 0} />
      <span className="tabular-nums">{days}</span>
    </Link>
  );
}
