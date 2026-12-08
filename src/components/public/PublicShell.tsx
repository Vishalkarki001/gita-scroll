import type { ReactNode } from "react";
import Link from "next/link";
import { getI18n } from "@/i18n/server";
import { localize } from "@/i18n/config";
import { getChapters, getMoods } from "@/lib/gita";
import { gitaChapterPath, gitaHubPath, gitaTopicPath } from "@/lib/paths";
import { Diya, Wordmark } from "@/components/ui/Brand";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { ThemeIconButton } from "@/components/layout/ThemeMenu";
import { AccountCta } from "./AccountCta";
import { VisitBeacon } from "./VisitBeacon";
import { InstallButton } from "@/components/pwa/InstallButton";

/** Frame for the public Gita library: simple header, the page, and a footer full of useful links. */
export async function PublicShell({ children }: { children: ReactNode }) {
  const { lang, t } = await getI18n();
  const p = t.pub;
  return (
    <div className="scroll-area h-full overflow-y-auto">
      <VisitBeacon />
      <header className="pt-safe sticky top-0 z-20 border-b border-line/70 bg-bg/92 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 md:px-6">
          <Link href={localize(lang, "/")} className="flex items-center gap-2" aria-label="Gita Scroll">
            <Diya size={24} />
            <Wordmark className="text-[1.3rem]" />
          </Link>
          <nav aria-label={p.gita} className="ml-4 hidden items-center gap-1 text-sm font-semibold md:flex">
            <Link href={gitaHubPath(lang)} className="rounded-full px-3 py-1.5 text-muted hover:bg-surface-2 hover:text-ink">
              {p.navChapters}
            </Link>
            <Link href={`${gitaHubPath(lang)}#topics`} className="rounded-full px-3 py-1.5 text-muted hover:bg-surface-2 hover:text-ink">
              {p.navTopics}
            </Link>
          </nav>
          <div className="ml-auto flex items-center gap-1">
            <InstallButton />
            <ThemeIconButton />
            <LanguageSwitcher />
            <AccountCta />
          </div>
        </div>
      </header>

      <main>{children}</main>

      <footer className="mt-16 border-t border-line bg-surface/50">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 text-sm md:grid-cols-[1.2fr_2fr_1fr] md:px-6">
          <div>
            <Link href={localize(lang, "/")} className="flex items-center gap-2">
              <Diya size={22} />
              <Wordmark className="text-xl" />
            </Link>
            <p className="mt-3 max-w-xs text-muted">{p.footerAbout}</p>
            <Link href={localize(lang, "/about")} className="mt-2 inline-block text-muted underline-offset-2 hover:text-accent hover:underline">
              {p.aboutLink}
            </Link>
          </div>
          <div>
            <p className="eyebrow">{p.navChapters}</p>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 sm:grid-cols-3">
              {getChapters(lang).map((c) => (
                <li key={c.number}>
                  <Link href={gitaChapterPath(c.number, lang)} className="text-muted hover:text-accent">
                    {c.number}. {c.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow">{p.navTopics}</p>
            <ul className="mt-3 space-y-1.5">
              {getMoods(lang).map((m) => (
                <li key={m.id}>
                  <Link href={gitaTopicPath(m.id, lang)} className="text-muted hover:text-accent">
                    {m.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <p className="border-t border-line px-4 py-4 text-center text-xs text-faint">© Gita Scroll · {p.footerRights}</p>
      </footer>
    </div>
  );
}
