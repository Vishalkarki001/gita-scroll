import "server-only";
import { getAllShloks, SPEAKER_NAMES } from "@/lib/gita";

/**
 * The verse catalog Claude chooses from: one line per shlok, always in the same order
 * so the prompt prefix stays byte-identical and prompt caching keeps hitting.
 */
export const VERSE_CATALOG: string = getAllShloks()
  .map(
    (s) =>
      `${s.id} | ${SPEAKER_NAMES[s.speaker]} | moods: ${(s.moods ?? []).join(",") || "-"} | lesson: ${s.lesson} | meaning: ${s.meaning}`,
  )
  .join("\n");

export const VERSE_IDS: ReadonlySet<string> = new Set(getAllShloks().map((s) => s.id));
