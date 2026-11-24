const DIGITS = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];

/** 47 → "४७" — used for chapter/verse numbers, like a printed Gita. */
export function toDeva(n: number | string): string {
  return String(n).replace(/\d/g, (d) => DIGITS[Number(d)]);
}
