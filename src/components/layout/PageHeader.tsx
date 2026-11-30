"use client";

import type { Route } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { StreakChip } from "./StreakChip";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { AccountButton } from "@/components/account/AccountMenu";
import { PAGE_WIDTH, type PageWidth } from "./nav-tabs";
import { ThemeIconButton } from "./ThemeMenu";
import { InstallButton } from "@/components/pwa/InstallButton";
import { useI18n } from "@/i18n/client";

interface Props {
  title: string;
  subtitle?: string;
  /** Small Devanagari/label line above the title */
  kicker?: string;
  backHref?: Route;
  /** Extra button next to the streak chip, e.g. search */
  action?: ReactNode;
  /** Match the page body's width on bigger screens */
  width?: PageWidth;
  /** Signed-out pages: only the language switcher on the right */
  minimal?: boolean;
}

/** Header for normal (non-reel) pages — big display title, like a book's chapter opener. */
export function PageHeader({ title, subtitle, kicker, backHref, action, width = "narrow", minimal = false }: Props) {
  const { t, lang } = useI18n();
  return (
    <header className="pt-safe sticky top-0 z-20 border-b border-line/70 bg-bg/92 backdrop-blur-md">
      <div className={`mx-auto flex w-full items-end gap-3 px-5 pt-4 pb-3.5 md:px-8 ${PAGE_WIDTH[width]}`}>
        {backHref && (
          <Link href={backHref} aria-label={t.common.back} className="-ml-2 mb-0.5 self-center rounded-full p-2 hover:bg-surface-2">
            <ArrowLeft size={20} aria-hidden />
          </Link>
        )}
        <div className="min-w-0 flex-1">
          {kicker && (
            <p lang={lang === "hi" ? "hi" : undefined} className={lang === "hi" ? "font-sanskrit text-sm text-accent" : "eyebrow text-accent"}>
              {kicker}
            </p>
          )}
          <h1 className="font-display text-[1.7rem] leading-[1.1]">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
        </div>
        <div className="mb-1 flex items-center gap-1 self-center">
          {action}
          <InstallButton className="md:hidden" />
          {minimal && <ThemeIconButton />}
          <LanguageSwitcher />
          {!minimal && <StreakChip />}
          {!minimal && <AccountButton />}
        </div>
      </div>
    </header>
  );
}
