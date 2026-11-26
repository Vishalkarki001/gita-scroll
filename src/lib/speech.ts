"use client";

import { PACE, pickVoice, sanskritPhrases, type LangPreference } from "./speech-voice";

/**
 * Free, offline-capable audio using the device's built-in Text-to-Speech, with a calm female voice
 * where the device has one (see speech-voice.ts). Sanskrit is read with a Hindi voice, phrase by
 * phrase; then the meaning in the app's language.
 * Later this can be swapped for pre-generated audio files (better pronunciation).
 */

export function isSpeechSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

// Chrome loads its voice list lazily; asking early means the first tap on "Suno" already gets the
// preferred female voice instead of the browser default.
if (isSpeechSupported()) {
  window.speechSynthesis.getVoices();
  window.speechSynthesis.addEventListener?.("voiceschanged", () => window.speechSynthesis.getVoices());
}

const SANSKRIT_LANGS: LangPreference = ["hi-IN", ["sa-IN", "mr-IN"]];
const ENGLISH: readonly string[] = ["en-IN", "en-GB", "en-US"];

function utter(text: string, langs: LangPreference, rate: number): SpeechSynthesisUtterance {
  const u = new SpeechSynthesisUtterance(text);
  const voice = pickVoice(window.speechSynthesis.getVoices(), langs);
  if (voice) u.voice = voice;
  const first = langs[0];
  u.lang = voice?.lang ?? (typeof first === "string" ? first : first[0]);
  u.rate = rate;
  return u;
}

export interface SpeakParts {
  sanskrit: string[];
  meaning?: string;
  /** BCP-47 language of the meaning: "en-IN" for English/Hinglish text, "hi-IN" for Hindi. */
  meaningLang?: string;
}

/** Speaks the shlok (and optionally its meaning). Resolves when finished or stopped. */
export function speakShlok({ sanskrit, meaning, meaningLang = "en-IN" }: SpeakParts): Promise<void> {
  if (!isSpeechSupported()) return Promise.resolve();
  const synth = window.speechSynthesis;
  synth.cancel();

  // One utterance per phrase gives a natural pause at each daṇḍa. Everything is queued right away
  // (no timers), so iOS Safari still treats it as part of the tap.
  const phrases = sanskritPhrases(sanskrit);
  const parts = (phrases.length ? phrases : [sanskrit.join(" ")]).map((p) => utter(p, SANSKRIT_LANGS, PACE.sanskrit));
  if (meaning) {
    // Hindi (and Hinglish) meanings with a Hindi voice; English with any English voice, Indian accent first.
    const langs: LangPreference = meaningLang.startsWith("hi") ? ["hi-IN", ENGLISH] : [ENGLISH, "hi-IN"];
    parts.push(utter(meaning, langs, PACE.meaning));
  }

  return new Promise((resolve) => {
    const last = parts[parts.length - 1];
    last.onend = () => resolve();
    last.onerror = () => resolve();
    for (const p of parts) {
      if (p !== last) p.onerror = () => resolve(); // stopped or failed midway
      synth.speak(p);
    }
  });
}

export function stopSpeaking() {
  if (isSpeechSupported()) window.speechSynthesis.cancel();
}
