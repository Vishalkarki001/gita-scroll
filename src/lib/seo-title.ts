/** Google shows about 60–65 characters of a title before cutting it off with "…". */
export const TITLE_MAX = 65;

/** The first (most descriptive) title that fits in a search result; the last one if none does. */
export function fitTitle(...options: string[]): string {
  return options.find((o) => o.length <= TITLE_MAX) ?? options[options.length - 1];
}
