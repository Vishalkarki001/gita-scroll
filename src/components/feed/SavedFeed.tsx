"use client";

import { useMemo } from "react";
import Link from "next/link";
import { Bookmark } from "lucide-react";
import type { Shlok } from "@/types/gita";
import { useAppState, useHydrated } from "@/lib/store";
import { ShlokFeed } from "./ShlokFeed";
import { PageHeader } from "@/components/layout/PageHeader";
import { Ornament } from "@/components/ui/Brand";

export function SavedFeed({ all }: { all: Shlok[] }) {
  const { bookmarks } = useAppState();
  const hydrated = useHydrated();

  const shloks = useMemo(() => {
    const byId = new Map(all.map((s) => [s.id, s]));
    return bookmarks.map((id) => byId.get(id)).filter((s): s is Shlok => Boolean(s));
  }, [all, bookmarks]);

  if (!hydrated) return <div className="h-full" />;

  if (shloks.length === 0) {
    return (
      <div className="flex h-full flex-col">
        <PageHeader kicker="संग्रह" title="Saved" backHref="/me" />
        <div className="flex flex-1 flex-col items-center justify-center px-10 text-center">
          <span className="grid size-16 place-items-center rounded-full border border-line bg-surface">
            <Bookmark size={26} strokeWidth={1.6} className="text-accent" aria-hidden />
          </span>
          <h2 className="mt-5 font-display text-2xl">Abhi kuch save nahi kiya</h2>
          <Ornament className="my-3 text-accent/60" />
          <p className="max-w-xs text-muted">Jo shlok dil ko chhoo jaaye, uspe Save dabao. Woh yahan sambhal ke rakha jayega.</p>
          <Link href="/" className="mt-6 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent">
            Feed pe chalo
          </Link>
        </div>
      </div>
    );
  }

  return (
    <ShlokFeed
      shloks={shloks}
      feedKey="saved"
      title="Saved"
      subtitle={`${shloks.length} shlok sambhal ke rakhe`}
      backHref="/me"
      resume={false}
    />
  );
}
