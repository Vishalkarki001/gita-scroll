import type { Metadata } from "next";
import { CHAPTERS } from "@/content/chapters";
import { localize } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { PageHeader } from "@/components/layout/PageHeader";
import { SearchShloks } from "@/components/search/SearchShloks";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.meta.search, description: t.meta.searchDescription };
}

const VERSE_COUNTS: Record<number, number> = Object.fromEntries(CHAPTERS.map((c) => [c.number, c.verseCount]));

export default async function SearchPage() {
  const { lang, t } = await getI18n();
  return (
    <div className="scroll-area h-full overflow-y-auto">
      <PageHeader kicker={t.kicker.search} title={t.meta.search} backHref={localize(lang, "/chapters")} />
      <div className="mx-auto w-full max-w-2xl md:px-3">
        <SearchShloks verseCounts={VERSE_COUNTS} />
      </div>
    </div>
  );
}
