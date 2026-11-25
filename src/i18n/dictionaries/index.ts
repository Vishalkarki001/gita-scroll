import type { Lang } from "../config";
import { en } from "./en";
import { hi } from "./hi";
import { hl, type Dict } from "./hl";

export type { Dict };

export const DICTS: Record<Lang, Dict> = { hl, en, hi };

export function getDict(lang: Lang): Dict {
  return DICTS[lang];
}
