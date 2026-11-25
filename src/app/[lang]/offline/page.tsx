import type { Metadata } from "next";
import Link from "next/link";
import { Diya, Ornament } from "@/components/ui/Brand";
import { localize } from "@/i18n/config";
import { getI18n } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.meta.offline, robots: { index: false } };
}

/** Shown by the service worker when a page isn't cached and there's no internet. */
export default async function OfflinePage() {
  const { lang, t } = await getI18n();
  return (
    <div className="flex h-full flex-col items-center justify-center px-10 text-center">
      <Diya size={56} />
      <h1 className="mt-6 font-display text-3xl">{t.system.offlineTitle}</h1>
      <Ornament className="my-4 text-accent/60" />
      <p className="max-w-xs text-muted">{t.system.offlineText}</p>
      <Link href={localize(lang, "/")} className="mt-7 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent">
        {t.system.openFeed}
      </Link>
    </div>
  );
}
