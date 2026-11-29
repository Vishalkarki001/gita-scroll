import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { getMoodShloks, getMoods } from "@/lib/gita";
import { moodPath } from "@/lib/paths";
import { getI18n } from "@/i18n/server";
import { fmt } from "@/i18n/config";
import { PageHeader } from "@/components/layout/PageHeader";
import { MoodIcon } from "@/components/ui/MoodIcon";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.meta.mood, description: t.meta.moodDescription };
}

export default async function MoodPage() {
  const { lang, t } = await getI18n();
  return (
    <div className="scroll-area h-full overflow-y-auto">
      <PageHeader kicker={t.kicker.mood} title={t.mood.title} subtitle={t.mood.subtitle} width="wide" />

      <ol className="mx-auto w-full max-w-5xl px-5 pt-2 pb-10 md:grid md:grid-cols-2 md:gap-x-10 md:px-8 lg:grid-cols-3">
        {getMoods(lang).map((m, i) => {
          const count = getMoodShloks(m.id).length;
          return (
            <li key={m.id} className="fade-up" style={{ animationDelay: `${i * 30}ms` }}>
              <Link href={moodPath(m.id, lang)} className="group flex items-center gap-4 border-b border-line py-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-accent-soft text-accent transition-transform group-active:scale-95">
                  <MoodIcon mood={m.id} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-[1.2rem] leading-tight group-hover:text-accent">{m.label}</span>
                  <span className="mt-0.5 line-clamp-2 block text-sm leading-snug text-muted">{m.tagline}</span>
                </span>
                <span className="flex shrink-0 items-center gap-0.5 text-xs tabular-nums text-faint">
                  {fmt(t.common.verses, { n: count })}
                  <ChevronRight size={16} aria-hidden />
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
