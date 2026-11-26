"use client";

/** Round profile photo, or the first letter of the name/email when there's no photo. */
export function Avatar({ url, label, size = 56 }: { url: string | null; label: string; size?: number }) {
  const initial = (label.trim()[0] ?? "?").toUpperCase();
  return (
    <span
      className="grid shrink-0 place-items-center overflow-hidden rounded-full border border-line bg-accent-soft font-display text-accent"
      style={{ width: size, height: size, fontSize: size * 0.42 }}
    >
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element -- tiny avatar from Supabase/Google; next/image adds nothing here
        <img src={url} alt="" width={size} height={size} className="size-full object-cover" referrerPolicy="no-referrer" />
      ) : (
        <span aria-hidden>{initial}</span>
      )}
    </span>
  );
}
