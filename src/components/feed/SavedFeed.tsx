"use client";

import { useMemo } from "react";
import Link from "next/link";
import { Bookmark } from "lucide-react";
import type { Shlok } from "@/types/gita";
import { useAppState, useHydrated } from "@/lib/store";
import { ShlokFeed } from "./ShlokFeed";
import { PageHeader } from "@/components/layout/PageHeader";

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
        <PageHeader title="Saved" backHref="/me" />
        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-10 text-center">
          <span className="grid size-16 place-items-center rounded-full bg-white/8">
            <Bookmark size={28} className="text-saffron" aria-hidden />
          </span>
          <h2 className="text-lg font-semibold">Abhi kuch save nahi kiya</h2>
          <p className="text-sm text-cream/60">Jo shlok dil ko chhoo jaaye, uspe Save dabao. Woh yahan mil jaayega.</p>
          <Link href="/" className="rounded-full bg-saffron px-5 py-2.5 text-sm font-semibold text-night">
            Feed pe chalo
          </Link>
        </div>
      </div>
    );
  }

  return <ShlokFeed shloks={shloks} feedKey="saved" title="Saved" subtitle="Aapke pasandida shlok" backHref="/me" resume={false} />;
}
