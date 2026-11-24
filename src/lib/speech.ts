"use client";

/**
 * Free, offline-capable audio using the browser's built-in Text-to-Speech.
 * Sanskrit is read with a Hindi voice; the Hinglish meaning with an Indian-English voice.
 * Later this can be swapped for pre-generated audio files (better pronunciation).
 */

export function isSpeechSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

function pickVoice(langs: string[]): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices();
  for (const lang of langs) {
    const exact = voices.find((v) => v.lang.replace("_", "-").toLowerCase() === lang.toLowerCase());
    if (exact) return exact;
  }
  for (const lang of langs) {
    const prefix = lang.split("-")[0].toLowerCase();
    const loose = voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
    if (loose) return loose;
  }
  return undefined;
}

function utter(text: string, langs: string[], rate: number): SpeechSynthesisUtterance {
  const u = new SpeechSynthesisUtterance(text);
  const voice = pickVoice(langs);
  if (voice) u.voice = voice;
  u.lang = voice?.lang ?? langs[0];
  u.rate = rate;
  return u;
}

export interface SpeakParts {
  sanskrit: string[];
  meaning?: string;
}

/** Speaks the shlok (and optionally its meaning). Resolves when finished or stopped. */
export function speakShlok({ sanskrit, meaning }: SpeakParts): Promise<void> {
  if (!isSpeechSupported()) return Promise.resolve();
  const synth = window.speechSynthesis;
  synth.cancel();

  const parts = [utter(sanskrit.join(" "), ["hi-IN", "sa-IN", "mr-IN"], 0.8)];
  if (meaning) parts.push(utter(meaning, ["en-IN", "hi-IN", "en-GB", "en-US"], 0.95));

  return new Promise((resolve) => {
    const last = parts[parts.length - 1];
    last.onend = () => resolve();
    last.onerror = () => resolve();
    parts[0].onerror = () => resolve();
    for (const p of parts) synth.speak(p);
  });
}

export function stopSpeaking() {
  if (isSpeechSupported()) window.speechSynthesis.cancel();
}
