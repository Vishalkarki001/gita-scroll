/** Small hand-drawn brand pieces: diya, wordmark, ornament divider, manuscript frame. */

export function Diya({ size = 20, lit = true, className = "" }: { size?: number; lit?: boolean; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className={className}>
      {lit && (
        <path
          className="flicker"
          d="M12 2.5c2.2 3 3.3 5.1 3.3 6.8A3.3 3.3 0 0 1 12 12.6a3.3 3.3 0 0 1-3.3-3.3c0-1.7 1.1-3.8 3.3-6.8Z"
          fill="var(--gold)"
        />
      )}
      {lit && <path d="M12 6.8c1 1.4 1.5 2.4 1.5 3.1a1.5 1.5 0 0 1-3 0c0-.7.5-1.7 1.5-3.1Z" fill="var(--surface)" />}
      <path d="M3 13.2h18c-.6 4.4-4.4 7.3-9 7.3s-8.4-2.9-9-7.3Z" fill={lit ? "var(--accent)" : "var(--faint)"} />
      <path d="M3 13.2h18" stroke="var(--ink)" strokeOpacity=".25" strokeWidth=".8" />
    </svg>
  );
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`font-display leading-none tracking-tight ${className}`}>
      Gita<span className="text-accent">·</span>Scroll
    </span>
  );
}

/** ——◆—— divider, like the ornaments between verses in printed Gitas. */
export function Ornament({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 12" className={`h-3 w-28 ${className}`} aria-hidden>
      <path d="M0 6h46M74 6h46" stroke="currentColor" strokeWidth=".8" />
      <path d="M60 1l5 5-5 5-5-5 5-5Z" fill="currentColor" />
      <circle cx="49" cy="6" r="1.3" fill="currentColor" />
      <circle cx="71" cy="6" r="1.3" fill="currentColor" />
    </svg>
  );
}

/** Corner flourishes for a manuscript-page feel. Place inside a `relative` box. */
export function Frame({ inset = 12, className = "" }: { inset?: number; className?: string }) {
  const corner = "M1 18V6a5 5 0 0 1 5-5h12";
  const pos = [
    { style: { top: inset, left: inset }, rotate: 0 },
    { style: { top: inset, right: inset }, rotate: 90 },
    { style: { bottom: inset, right: inset }, rotate: 180 },
    { style: { bottom: inset, left: inset }, rotate: 270 },
  ];
  return (
    <div className={`pointer-events-none absolute inset-0 text-accent/45 ${className}`} aria-hidden>
      <div className="absolute border border-current opacity-40" style={{ inset: inset + 4 }} />
      {pos.map((p, i) => (
        <svg key={i} viewBox="0 0 20 20" className="absolute size-5" style={{ ...p.style, transform: `rotate(${p.rotate}deg)` }}>
          <path d={corner} fill="none" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="6" cy="6" r="1.6" fill="currentColor" />
        </svg>
      ))}
    </div>
  );
}
