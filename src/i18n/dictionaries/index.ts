import type { Lang } from "../config";
import { en, type Dict } from "./en";
import { hi } from "./hi";

export type { Dict };

export const DICTS: Record<Lang, Dict> = { en, hi };

export function getDict(lang: Lang): Dict {
  return DICTS[lang];
}
