import { lang as rootLang } from "next/root-params";
import { notFound } from "next/navigation";
import { isLang, type Lang } from "./config";
import { getDict, type Dict } from "./dictionaries";

/** The language of the current page (from the app/[lang] root segment). Server Components only. */
export async function getLang(): Promise<Lang> {
  const value = await rootLang();
  if (!isLang(value)) notFound();
  return value;
}

/** Language + its UI dictionary for the current page. */
export async function getI18n(): Promise<{ lang: Lang; t: Dict }> {
  const lang = await getLang();
  return { lang, t: getDict(lang) };
}
