import type { Route } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { StreakChip } from "@/components/layout/StreakChip";

interface Props {
  title: string;
  subtitle?: string;
  backHref?: Route;
  progress?: string;
}

/** Transparent header that floats over the reels. */
export function FeedHeader({ title, subtitle, backHref, progress }: Props) {
  return (
    <header className="pt-safe pointer-events-none absolute inset-x-0 top-0 z-10 bg-linear-to-b from-night/90 to-transparent">
      <div className="pointer-events-auto flex h-16 items-center gap-3 px-4">
        {backHref && (
          <Link href={backHref} aria-label="Wapas" className="-ml-1 rounded-full p-2 hover:bg-white/10">
            <ArrowLeft size={20} aria-hidden />
          </Link>
        )}
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-base font-semibold">{title}</h1>
          {subtitle && <p className="truncate text-xs text-cream/60">{subtitle}</p>}
        </div>
        {progress && <span className="text-xs tabular-nums text-cream/50">{progress}</span>}
        <StreakChip />
      </div>
    </header>
  );
}
