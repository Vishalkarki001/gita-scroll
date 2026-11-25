"use client";

import Link from "next/link";
import { Diya, Ornament } from "@/components/ui/Brand";
import { useI18n } from "@/i18n/client";

export default function NotFound() {
  const { t, href } = useI18n();
  return (
    <div className="flex h-full flex-col items-center justify-center px-10 text-center">
      <Diya size={56} lit={false} />
      <p lang="sa" className="font-sanskrit mt-6 text-accent">
        {t.system.notFoundKicker}
      </p>
      <h1 className="mt-1 font-display text-3xl">{t.system.notFoundTitle}</h1>
      <Ornament className="my-4 text-accent/60" />
      <p className="max-w-xs text-muted">{t.system.notFoundText}</p>
      <Link href={href("/")} className="mt-7 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent">
        {t.common.goToFeed}
      </Link>
    </div>
  );
}
