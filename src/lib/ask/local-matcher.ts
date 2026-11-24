/**
 * Offline "Gita se poochho": keyword → mood matching. Used when no Claude API key is
 * configured or the API call fails, so the feature always gives a useful answer.
 * Pure functions (no imports) so they are unit-testable.
 */

const MOOD_KEYWORDS: Record<string, string[]> = {
  stress: ["stress", "tension", "pressure", "deadline", "workload", "pareshan", "pressure", "boss", "office", "kaam ka"],
  gussa: ["gussa", "gusse", "angry", "anger", "irritat", "chidchid", "jhagda", "jhagde", "ladai", "fight", "naraz"],
  darr: ["darr", "dar lag", "fear", "scared", "anxiety", "anxious", "ghabra", "nervous", "panic", "future ka"],
  dukh: ["dukh", "sad", "udaas", "udas", "rona", "ro raha", "ro rahi", "breakup", "break up", "death", "guzar", "khoya", "loss", "akela", "akeli", "lonely", "dil toot", "heartbreak", "miss"],
  motivation: ["motivation", "lazy", "aalas", "alas", "procrastinat", "himmat", "give up", "energy nahi", "mann nahi", "man nahi", "bored"],
  confusion: ["confus", "decision", "samajh nahi", "kya karu", "kya karun", "choose", "career", "dilemma", "galat ya sahi", "sahi kya"],
  focus: ["focus", "padhai", "padh nahi", "study", "exam", "phone", "distract", "concentrat", "reels", "social media", "instagram", "addict"],
  failure: ["fail", "haar", "reject", "nahi mila", "nahi hua", "result", "marks", "loss ho", "selection", "interview"],
  overthinking: ["overthink", "over think", "soch", "sochta", "sochti", "neend", "sleep", "dimaag", "mind", "thoughts", "khayal"],
  shanti: ["shanti", "peace", "sukoon", "calm", "meditat", "dhyan", "relax"],
};

const CRISIS_KEYWORDS = [
  "suicide", "suicidal", "khudkushi", "aatmhatya", "atmhatya", "kill myself", "end my life", "end it all",
  "marna chahta", "marna chahti", "mar jaana", "mar jana chahta", "mar jana chahti", "jeena nahi", "jeene ka mann nahi",
  "khud ko khatam", "self harm", "self-harm", "hurt myself", "khud ko nuksaan",
];

export function detectCrisis(text: string): boolean {
  const t = text.toLowerCase();
  return CRISIS_KEYWORDS.some((k) => t.includes(k));
}

/** Moods ranked by keyword hits (best first). Empty when nothing matched. */
export function rankMoods(text: string): string[] {
  const t = text.toLowerCase();
  return Object.entries(MOOD_KEYWORDS)
    .map(([mood, words]) => [mood, words.filter((w) => t.includes(w)).length] as const)
    .filter(([, score]) => score > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([mood]) => mood);
}
