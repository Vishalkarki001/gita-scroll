import type { Shlok } from "@/types/gita";
import { toDeva } from "@/lib/devanagari";

interface Props {
  shlok: Pick<Shlok, "sanskrit" | "transliteration" | "verse">;
  showTransliteration?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZES = { sm: "text-[1.1rem]", md: "text-[1.4rem]", lg: "text-[1.65rem]" } as const;

/**
 * Sanskrit block in manuscript style: the closing "॥ ४७ ॥" is in red ink, as in hand-written pothis.
 * Presentational only — works in server and client components.
 */
export function ShlokText({ shlok, showTransliteration, size = "md", className = "" }: Props) {
  const lines = shlok.sanskrit.map((l, i) => (i === shlok.sanskrit.length - 1 ? l.replace(/\s*॥\s*$/u, "") : l));

  return (
    <div className={`text-center ${className}`}>
      <p lang="sa" className={`sanskrit text-ink ${SIZES[size]}`}>
        {lines.map((line, i) => (
          <span key={i} className="block">
            {line}
            {i === lines.length - 1 && <span className="whitespace-nowrap text-accent"> ॥{toDeva(shlok.verse)}॥</span>}
          </span>
        ))}
      </p>
      {showTransliteration && (
        <p lang="sa-Latn" className="mt-3 text-[0.85rem] leading-relaxed text-muted italic text-balance">
          {shlok.transliteration.map((line, i) => (
            <span key={i} className="block">
              {line}
            </span>
          ))}
        </p>
      )}
    </div>
  );
}
