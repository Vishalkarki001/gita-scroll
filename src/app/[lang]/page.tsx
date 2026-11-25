import { ShlokFeed } from "@/components/feed/ShlokFeed";
import { getForYouFeed, toFeed } from "@/lib/gita";
import { getI18n } from "@/i18n/server";

export default async function HomePage() {
  const { lang, t } = await getI18n();
  const { ids, initial } = toFeed(getForYouFeed(lang));
  return <ShlokFeed ids={ids} initial={initial} feedKey="for-you" title="Gita Scroll" subtitle={t.feed.subtitle} brand />;
}
