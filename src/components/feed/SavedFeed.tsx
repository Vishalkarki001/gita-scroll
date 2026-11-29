"use client";

import Link from "next/link";
import { Bookmark } from "lucide-react";
import { useAppState, useHydrated } from "@/lib/store";
import { ShlokFeed } from "./ShlokFeed";
import { PageHeader } from "@/components/layout/PageHeader";
import { Ornament } from "@/components/ui/Brand";
import { fmt } from "@/i18n/config";
import { useI18n } from "@/i18n/client";

/** Bookmarked ids live in localStorage; their content loads per adhyay like every other feed. */
export function SavedFeed() {
  const { bookmarks } = useAppState();
  const hydrated = useHydrated();
  const { t, href } = useI18n();

  if (!hydrated) return <div className="h-full" />;

  if (bookmarks.length === 0) {
    return (
      <div className="flex h-full flex-col">
        <PageHeader kicker={t.kicker.saved} title={t.feed.savedTitle} backHref={href("/me")} />
        <div className="flex flex-1 flex-col items-center justify-center px-10 text-center">
          <span className="grid size-16 place-items-center rounded-full border border-line bg-surface">
            <Bookmark size={26} strokeWidth={1.6} className="text-accent" aria-hidden />
          </span>
          <h2 className="mt-5 font-display text-2xl">{t.feed.savedEmptyTitle}</h2>
          <Ornament className="my-3 text-accent/60" />
          <p className="max-w-xs text-muted">{t.feed.savedEmptyText}</p>
          <Link href={href("/")} className="mt-6 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent">
            {t.common.goToFeed}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <ShlokFeed
      ids={bookmarks}
      feedKey="saved"
      title={t.feed.savedTitle}
      subtitle={fmt(t.feed.savedSubtitle, { n: bookmarks.length })}
      backHref={href("/me")}
      resume={false}
    />
  );
}
