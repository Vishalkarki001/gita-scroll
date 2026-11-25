"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { sentenceContinuation } from "@/lib/continuation";
import { shlokPath } from "@/lib/paths";
import { fmt } from "@/i18n/config";
import { useI18n } from "@/i18n/client";

interface Props {
  shlok: { chapter: number; verse: number; meaning: string };
  /** Which side to render: before the meaning ("start") or after it ("end"). */
  side: "start" | "end";
  className?: string;
}

/** "This sentence begins at 12.13" / "Continues in 12.14" — for sentences spread over several shloks. */
export function ContinuationNote({ shlok, side, className = "" }: Props) {
  const { lang, t } = useI18n();
  const { fromPrevious, toNext } = sentenceContinuation(shlok.meaning);
  const base = `flex items-center gap-1 text-xs font-semibold text-accent ${className}`;

  if (side === "start" && fromPrevious && shlok.verse > 1) {
    const prev = { chapter: shlok.chapter, verse: shlok.verse - 1 };
    return (
      <Link href={shlokPath(prev, lang)} className={base}>
        <ArrowLeft size={13} aria-hidden /> {fmt(t.common.continuesFrom, { id: `${prev.chapter}.${prev.verse}` })}
      </Link>
    );
  }
  if (side === "end" && toNext) {
    const next = { chapter: shlok.chapter, verse: shlok.verse + 1 };
    return (
      <Link href={shlokPath(next, lang)} className={`${base} justify-end`}>
        {fmt(t.common.continuesIn, { id: `${next.chapter}.${next.verse}` })} <ArrowRight size={13} aria-hidden />
      </Link>
    );
  }
  return null;
}
