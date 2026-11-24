import { ImageResponse } from "next/og";
import { getAllShloks, getShlok, SPEAKER_NAMES } from "@/lib/gita";

/** WhatsApp / Twitter link preview for every shlok (Latin text only, so no font files needed). */
export const alt = "Bhagavad Gita shlok";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return getAllShloks().map((s) => ({ chapter: String(s.chapter), verse: String(s.verse) }));
}

export default async function Image({ params }: { params: Promise<{ chapter: string; verse: string }> }) {
  const { chapter, verse } = await params;
  const shlok = getShlok(Number(chapter), Number(verse));

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          color: "#fbf3e4",
          background: "radial-gradient(circle at 50% 0%, rgba(245,165,36,0.45), #0b0814 65%)",
          backgroundColor: "#0b0814",
        }}
      >
        <div style={{ display: "flex", fontSize: 30, letterSpacing: 8, color: "#f5a524", fontWeight: 700 }}>GITA SCROLL</div>
        <div style={{ display: "flex", fontSize: 64, fontWeight: 700, lineHeight: 1.2 }}>
          {shlok ? `"${shlok.lesson}"` : "Bhagavad Gita, reels ki tarah"}
        </div>
        <div style={{ display: "flex", fontSize: 30, color: "rgba(251,243,228,0.7)" }}>
          {shlok ? `Bhagavad Gita ${shlok.id} · ${SPEAKER_NAMES[shlok.speaker]}` : "Roz ek shlok"}
        </div>
      </div>
    ),
    size,
  );
}
