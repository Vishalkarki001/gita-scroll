import type { Route } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { StreakChip } from "@/components/layout/StreakChip";
import { Wordmark } from "@/components/ui/Brand";

interface Props {
  title: string;
  subtitle?: string;
  backHref?: Route;
  brand?: boolean;
  progress?: string;
}

/** Header that floats over the reels and fades into the paper. */
export function FeedHeader({ title, subtitle, backHref, brand, progress }: Props) {
  return (
    <header className="pt-safe pointer-events-none absolute inset-x-0 top-0 z-20 bg-linear-to-b from-bg via-bg/85 to-transparent">
      <div className="pointer-events-auto flex h-16 items-center gap-2 px-4">
        {backHref && (
          <Link href={backHref} aria-label="Wapas" className="-ml-1.5 rounded-full p-2 text-ink hover:bg-surface-2">
            <ArrowLeft size={20} aria-hidden />
          </Link>
        )}
        <div className="min-w-0 flex-1">
          {brand ? (
            <h1>
              <Wordmark className="text-[1.45rem]" />
              <span className="sr-only">{title}</span>
            </h1>
          ) : (
            <>
              <h1 className="truncate font-display text-lg leading-tight">{title}</h1>
              {subtitle && <p className="truncate text-xs text-muted">{subtitle}</p>}
            </>
          )}
        </div>
        {progress && <span className="text-xs tabular-nums text-faint">{progress}</span>}
        <StreakChip />
      </div>
    </header>
  );
}
