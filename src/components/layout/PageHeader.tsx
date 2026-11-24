import type { Route } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { StreakChip } from "./StreakChip";

interface Props {
  title: string;
  subtitle?: string;
  backHref?: Route;
}

/** Header for normal (non-reel) pages. */
export function PageHeader({ title, subtitle, backHref }: Props) {
  return (
    <header className="pt-safe sticky top-0 z-10 bg-night/90 backdrop-blur-md">
      <div className="flex items-center gap-3 px-4 py-4">
        {backHref && (
          <Link href={backHref} aria-label="Wapas" className="-ml-1 rounded-full p-2 hover:bg-white/10">
            <ArrowLeft size={20} aria-hidden />
          </Link>
        )}
        <div className="min-w-0 flex-1">
          <h1 className="text-xl font-semibold leading-tight">{title}</h1>
          {subtitle && <p className="mt-0.5 text-sm text-cream/60">{subtitle}</p>}
        </div>
        <StreakChip />
      </div>
    </header>
  );
}
