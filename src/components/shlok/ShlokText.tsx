import type { Shlok } from "@/types/gita";

interface Props {
  shlok: Pick<Shlok, "sanskrit" | "transliteration">;
  showTransliteration?: boolean;
  size?: "md" | "lg";
  className?: string;
}

/** Presentational Sanskrit block — works in both server and client components. */
export function ShlokText({ shlok, showTransliteration, size = "md", className = "" }: Props) {
  return (
    <div className={`text-center ${className}`}>
      <p lang="sa" className={`sanskrit text-cream ${size === "lg" ? "text-[1.6rem]" : "text-[1.35rem]"}`}>
        {shlok.sanskrit.map((line, i) => (
          <span key={i} className="block">
            {line}
          </span>
        ))}
      </p>
      {showTransliteration && (
        <p lang="sa-Latn" className="mt-3 text-[0.8rem] leading-relaxed text-cream/55 italic text-balance">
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
