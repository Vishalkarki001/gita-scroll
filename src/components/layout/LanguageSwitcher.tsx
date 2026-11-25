"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Check, Languages } from "lucide-react";
import { LANGS, LANG_COOKIE, LANG_META, localize, splitLangPath, type Lang } from "@/i18n/config";
import { useI18n } from "@/i18n/client";

/** Remember the choice (read by src/proxy.ts) and open the same page in the new language. */
export function switchLanguage(to: Lang, pathname: string) {
  document.cookie = `${LANG_COOKIE}=${to}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
  const { path } = splitLangPath(pathname);
  // A different root layout per language → a full page load, which is what we want here.
  window.location.assign(localize(to, path));
}

const SHORT: Record<Lang, string> = { hl: "Hing", en: "EN", hi: "हि" };

/** Compact language button for the page headers: Hinglish · English · हिन्दी. */
export function LanguageSwitcher() {
  const { lang, t } = useI18n();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`${t.common.language}: ${LANG_META[lang].label}`}
        className="flex items-center gap-1 rounded-full border border-line bg-surface/80 py-1 pr-2.5 pl-2 text-xs font-semibold backdrop-blur-sm hover:border-accent/50"
      >
        <Languages size={14} aria-hidden className="text-accent" />
        {SHORT[lang]}
      </button>
      {open && (
        <ul
          role="menu"
          aria-label={t.common.language}
          className="fade-up absolute top-full right-0 z-40 mt-2 w-40 overflow-hidden rounded-xl border border-line bg-surface py-1 shadow-lg"
        >
          {LANGS.map((l) => (
            <li key={l} role="none">
              <button
                type="button"
                role="menuitemradio"
                aria-checked={l === lang}
                lang={LANG_META[l].htmlLang}
                onClick={() => {
                  setOpen(false);
                  if (l !== lang) switchLanguage(l, pathname);
                }}
                className="flex w-full items-center justify-between px-4 py-2.5 text-left text-sm hover:bg-surface-2"
              >
                <span className={l === lang ? "font-semibold text-accent" : ""}>{LANG_META[l].label}</span>
                {l === lang && <Check size={15} className="text-accent" aria-hidden />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
