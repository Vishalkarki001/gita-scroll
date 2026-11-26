/** Small display helpers for the admin panel (Hinglish, India time). */

export function ago(iso: string | null | undefined): string {
  if (!iso) return "—";
  const ms = Date.now() - new Date(iso).getTime();
  const min = Math.round(ms / 60_000);
  if (min < 1) return "abhi";
  if (min < 60) return `${min} min pehle`;
  const h = Math.round(min / 60);
  if (h < 24) return `${h} ghante pehle`;
  const d = Math.round(h / 24);
  if (d === 1) return "kal";
  if (d < 30) return `${d} din pehle`;
  return dateLabel(iso);
}

export function dateLabel(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
}

export function dateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });
}

export function shortDay(day: string): string {
  return new Date(`${day}T12:00:00+05:30`).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
}

export const LANGUAGE_NAMES: Record<string, string> = { hl: "Hinglish", en: "English", hi: "हिन्दी" };
