/**
 * Pure streak + day helpers (no imports, no browser APIs) so they are easy to test.
 * A "day key" is the user's local calendar date as "YYYY-MM-DD".
 */

export interface StreakState {
  current: number;
  best: number;
  /** Last day the user read at least one shlok */
  lastDay: string | null;
}

export const EMPTY_STREAK: StreakState = { current: 0, best: 0, lastDay: null };

export function toDayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Whole days between two day keys (b - a). Uses UTC so DST never shifts it. */
export function daysBetween(a: string, b: string): number {
  const [ay, am, ad] = a.split("-").map(Number);
  const [by, bm, bd] = b.split("-").map(Number);
  return Math.round((Date.UTC(by, bm - 1, bd) - Date.UTC(ay, am - 1, ad)) / 86_400_000);
}

/** Record that the user read something on `today`. */
export function registerActivity(state: StreakState, today: string): StreakState {
  if (state.lastDay === today) return state;
  const gap = state.lastDay ? daysBetween(state.lastDay, today) : Infinity;
  // A clock moved backwards — don't punish the user, just keep the streak.
  if (gap < 0) return state;
  const current = gap === 1 ? state.current + 1 : 1;
  return { current, best: Math.max(state.best, current), lastDay: today };
}

/** Streak to show right now: it is still alive today if the user read today or yesterday. */
export function activeStreak(state: StreakState, today: string): number {
  if (!state.lastDay) return 0;
  const gap = daysBetween(state.lastDay, today);
  return gap === 0 || gap === 1 ? state.current : 0;
}

/** Days since a fixed epoch — used to pick the same "Aaj ka shlok" for everyone on a given day. */
export function dayNumber(today: string): number {
  return daysBetween("2024-01-01", today);
}

/** "2026-11-24" + 1 → "2026-11-25" (UTC math, so DST never shifts it). */
export function addDays(day: string, n: number): string {
  const [y, m, d] = day.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, "0")}-${String(t.getUTCDate()).padStart(2, "0")}`;
}

/** Last 7 days (oldest first) with whether each was part of the current streak. */
export function lastSevenDays(state: StreakState, today: string): { day: string; lit: boolean }[] {
  const alive = activeStreak(state, today) > 0 && state.lastDay;
  const start = alive ? addDays(state.lastDay!, -(state.current - 1)) : null;
  return Array.from({ length: 7 }, (_, i) => {
    const day = addDays(today, i - 6);
    const lit = Boolean(alive && start && daysBetween(start, day) >= 0 && daysBetween(day, state.lastDay!) >= 0);
    return { day, lit };
  });
}
