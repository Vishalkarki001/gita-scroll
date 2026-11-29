import type { Metadata } from "next";
import { getAllShloks, getDailyPool } from "@/lib/gita";
import { getI18n } from "@/i18n/server";
import { PageHeader } from "@/components/layout/PageHeader";
import { MyJourney } from "@/components/layout/MyJourney";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.meta.me };
}

export default async function MePage() {
  const { lang, t } = await getI18n();
  return (
    <div className="scroll-area h-full overflow-y-auto">
      <PageHeader kicker={t.kicker.me} title={t.me.title} subtitle={t.me.subtitle} />
      <div className="mx-auto w-full max-w-2xl md:px-3">
        <MyJourney daily={getDailyPool(lang)} total={getAllShloks().length} />
      </div>
    </div>
  );
}
