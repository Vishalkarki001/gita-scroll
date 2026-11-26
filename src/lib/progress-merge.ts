/**
 * How this phone's progress and the account's progress come together on sign-in.
 * Pure functions (no browser or network) so they are unit-tested.
 *
 * Rules: saved and read shloks are a union (nothing is ever lost); the streak is recomputed from
 * the days with reading on either side; the best streak only ever goes up.
 */
import { z } from "zod";
import { addDays, daysBetween, type StreakState } from "./streak.ts";

export interface DayRecord {
  day: string;
  ids: string[];
}

export interface LocalProgress {
  bookmarks: string[];
  readIds: string[];
  streak: StreakState;
  today: { day: string; ids: string[] };
}

/** What merge_progress (see supabase/migrations) returns. Checked, never trusted blindly. */
export const RemoteProgressSchema = z.object({
  bookmarks: z.array(z.string()).max(2000),
  reads: z.array(z.string()).max(2000),
  days: z.array(z.object({ day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), ids: z.array(z.string()).max(2000) })).max(5000),
  best_streak: z.number().int().min(0),
});
export type RemoteProgress = z.infer<typeof RemoteProgressSchema>;

const SHLOK_ID = /^(1[0-8]|[1-9])\.([1-9][0-9]?)$/;
export const isShlokId = (id: string) => SHLOK_ID.test(id);

const unique = <T,>(list: Iterable<T>) => [...new Set(list)];

/** The days the local streak covers (its last day and the ones before it). */
export function streakDays(streak: StreakState): string[] {
  if (!streak.lastDay || streak.current < 1) return [];
  return Array.from({ length: Math.min(streak.current, 3650) }, (_, i) => addDays(streak.lastDay!, -i));
}

/** The streak a set of reading days adds up to (days in any order, duplicates fine). */
export function streakFromDays(days: Iterable<string>, best = 0): StreakState {
  const sorted = unique(days).sort();
  if (sorted.length === 0) return { current: 0, best, lastDay: null };
  let run = 1;
  let longest = 1;
  for (let i = 1; i < sorted.length; i++) {
    run = daysBetween(sorted[i - 1], sorted[i]) === 1 ? run + 1 : 1;
    longest = Math.max(longest, run);
  }
  // `run` is now the length of the run that ends on the last day.
  return { current: run, best: Math.max(best, longest), lastDay: sorted[sorted.length - 1] };
}

/** Everything this phone knows, in the shape merge_progress takes. */
export function toMergePayload(local: LocalProgress, today: string) {
  const days = new Map<string, Set<string>>();
  for (const day of streakDays(local.streak)) days.set(day, new Set());
  if (local.today.day) {
    const ids = days.get(local.today.day) ?? new Set<string>();
    for (const id of local.today.ids) if (isShlokId(id)) ids.add(id);
    days.set(local.today.day, ids);
  }
  // The phone doesn't remember when each older shlok was first read: count them from its last reading day.
  const readDay = local.streak.lastDay ?? today;
  return {
    p_bookmarks: unique(local.bookmarks.filter(isShlokId)),
    p_reads: unique(local.readIds.filter(isShlokId)).map((id) => ({ id, day: readDay })),
    p_days: [...days].map(([day, ids]) => ({ day, ids: [...ids] })),
    p_best: local.streak.best,
  };
}

/** The phone's new progress once the account has answered. */
export function applyRemote(local: LocalProgress, remote: RemoteProgress, today: string): LocalProgress {
  const remoteToday = remote.days.find((d) => d.day === today)?.ids ?? [];
  const localToday = local.today.day === today ? local.today.ids : [];
  return {
    bookmarks: unique([...remote.bookmarks, ...local.bookmarks].filter(isShlokId)),
    readIds: unique([...local.readIds, ...remote.reads].filter(isShlokId)),
    streak: streakFromDays(
      [...remote.days.map((d) => d.day), ...streakDays(local.streak)],
      Math.max(remote.best_streak, local.streak.best),
    ),
    today: { day: today, ids: unique([...localToday, ...remoteToday].filter(isShlokId)) },
  };
}
