import type { SpeakerId } from "@/types/gita";
import { SPEAKER_TEXT } from "@/content/i18n";
import type { Lang } from "@/i18n/config";

export const SPEAKER_NAMES: Record<SpeakerId, string> = {
  krishna: "Shri Krishna",
  arjun: "Arjun",
  sanjay: "Sanjay",
  dhritarashtra: "Dhritarashtra",
};

/** Speaker name as shown in `lang` (Devanagari in Hindi). */
export function speakerName(speaker: SpeakerId, lang: Lang): string {
  return lang === "hi" ? SPEAKER_TEXT.hi[speaker] : SPEAKER_NAMES[speaker];
}
