/**
 * Some Sanskrit sentences run across several shloks (e.g. 12.13–12.14, 13.8–13.12).
 * Their meanings start and/or end with "…" or "—". A card shows one shlok at a time,
 * so the UI points to the neighbouring shlok that completes the sentence.
 */
const MARK = /(?:…|\.\.\.|—|–)/;
const START = new RegExp(`^\\s*${MARK.source}`);
const END = new RegExp(`${MARK.source}\\s*$`);

export function sentenceContinuation(meaning: string): { fromPrevious: boolean; toNext: boolean } {
  return { fromPrevious: START.test(meaning), toNext: END.test(meaning) };
}
