/**
 * Pure helpers for the read-aloud feature (no browser APIs here, so they are unit-tested).
 *
 * Voice choice: until recorded/AI audio files arrive, we use the device's own voices and prefer a
 * calm female voice — Lekha (Apple), Google हिन्दी (Chrome/Android), Swara/Kalpana (Microsoft);
 * Veena/Neerja/Heera for Indian English.
 */

export interface VoiceInfo {
  name: string;
  lang: string;
  localService?: boolean;
}

// Voice names rarely say their gender, so these are the well-known ones (Apple · Microsoft · Google).
const FEMALE =
  /lekha|swara|kalpana|neerja|heera|veena|aditi|ananya|google\s*(हिन्दी|hindi)|samantha|karen|moira|tessa|fiona|victoria|allison|\bava\b|susan|zira|\baria\b|jenny|sonia|libby|google us english|female/i;
const MALE = /madhur|hemant|rishi|prabhat|ravi|aarav|daniel|\balex\b|\bfred\b|\btom\b|oliver|david|\bmark\b|\bguy\b|ryan|arthur|aaron|\bmale\b/i;
const NATURAL = /natural|online|enhanced|premium|neural/i;

/**
 * Languages to try, best first. A nested array is one group of equally good languages
 * (e.g. any English accent for English text), so a female voice can win inside the group.
 */
export type LangPreference = readonly (string | readonly string[])[];

/**
 * Higher is better; -1 means the voice speaks none of the languages.
 * The language group always decides first; inside a group, female voices win.
 */
export function scoreVoice(voice: VoiceInfo, langs: LangPreference): number {
  const lang = voice.lang.replace("_", "-").toLowerCase();
  let base = -1;
  langs.forEach((entry, i) => {
    const group = typeof entry === "string" ? [entry] : entry;
    const weight = (langs.length - i) * 100;
    group.forEach((l, j) => {
      const want = l.toLowerCase();
      const order = group.length - j; // small nudge towards the first accent listed
      if (lang === want) base = Math.max(base, weight + 10 + order);
      else if (lang.split("-")[0] === want.split("-")[0]) base = Math.max(base, weight + order);
    });
  });
  if (base < 0) return -1;
  const name = voice.name;
  const female = FEMALE.test(name) && !/\bmale\b/i.test(name.replace(/female/gi, ""));
  return base + (female ? 8 : 0) - (!female && MALE.test(name) ? 8 : 0) + (NATURAL.test(name) ? 2 : 0);
}

export function pickVoice<V extends VoiceInfo>(voices: readonly V[], langs: LangPreference): V | undefined {
  let best: V | undefined;
  let bestScore = -1;
  for (const v of voices) {
    const s = scoreVoice(v, langs);
    if (s > bestScore) {
      best = v;
      bestScore = s;
    }
  }
  return best;
}

/**
 * Splits a shlok into the phrases to speak, pausing at each daṇḍa (। ॥) rather than at line ends —
 * some words are split across lines (e.g. 2.20 "कदाचि / न्नायं").
 */
export function sanskritPhrases(lines: readonly string[]): string[] {
  return lines
    .join(" ")
    .replace(/\s+/g, " ")
    .split(/[।॥]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Calm pacing (1 = the voice's normal speed). */
export const PACE = { sanskrit: 0.72, meaning: 0.88 } as const;
