import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { AskGita } from "@/components/ask/AskGita";
import { getI18n } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.meta.ask, description: t.meta.askDescription };
}

export default async function AskPage() {
  const { t } = await getI18n();
  return (
    <div className="scroll-area h-full overflow-y-auto">
      <PageHeader kicker={t.kicker.ask} title={t.ask.title} subtitle={t.ask.subtitle} />
      <div className="mx-auto w-full max-w-2xl md:px-3">
        <AskGita />
      </div>
    </div>
  );
}
