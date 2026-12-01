"use client";

import { useState } from "react";
import { shortDay } from "./format";

/**
 * One series per chart (never two scales): thin bars with 4px rounded tops anchored to the
 * baseline, 2px gaps, a recessive baseline, and a hover/focus readout. A hidden table carries
 * the same numbers for screen readers.
 */
export function BarChart({ title, unit, data, period = "30 days" }: { title: string; unit: string; data: { day: string; value: number }[]; period?: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...data.map((d) => d.value));
  const total = data.reduce((s, d) => s + d.value, 0);
  const W = 300;
  const H = 96;
  const gap = 2;
  const bw = (W - gap * (data.length - 1)) / data.length;
  const shown = hover !== null ? data[hover] : null;

  return (
    <figure className="rounded-xl border border-line bg-surface p-4">
      <figcaption className="flex items-baseline justify-between gap-3">
        <span className="font-semibold">{title}</span>
        <span className="text-xs tabular-nums text-muted">
          {shown ? `${shortDay(shown.day)}: ${shown.value} ${unit}` : `${period}: ${total} ${unit}`}
        </span>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H + 1}`} className="mt-3 block h-24 w-full" role="img" aria-label={`${title}, last ${period}`} onMouseLeave={() => setHover(null)}>
        {data.map((d, i) => {
          const h = d.value === 0 ? 0 : Math.max(3, (d.value / max) * H);
          const x = i * (bw + gap);
          return (
            <g key={d.day} onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} tabIndex={0} aria-label={`${shortDay(d.day)}: ${d.value}`}>
              {/* full-height hit target, bigger than the mark */}
              <rect x={x} y={0} width={bw} height={H} fill="transparent" />
              {h > 0 && (
                <path
                  d={`M${x},${H} v${-(h - Math.min(4, h))} q0,${-Math.min(4, h)} ${Math.min(4, bw / 2)},${-Math.min(4, h)} h${bw - 2 * Math.min(4, bw / 2)} q${Math.min(4, bw / 2)},0 ${Math.min(4, bw / 2)},${Math.min(4, h)} v${h - Math.min(4, h)} z`}
                  className={hover === i ? "fill-ink" : "fill-accent"}
                />
              )}
            </g>
          );
        })}
        <line x1={0} x2={W} y1={H + 0.5} y2={H + 0.5} className="stroke-line" strokeWidth={1} />
      </svg>
      <div className="mt-1 flex justify-between text-[10px] text-faint">
        <span>{data[0] && shortDay(data[0].day)}</span>
        <span>today</span>
      </div>
      <table className="sr-only">
        <caption>{title}</caption>
        <tbody>
          {data.map((d) => (
            <tr key={d.day}>
              <th scope="row">{d.day}</th>
              <td>{d.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
