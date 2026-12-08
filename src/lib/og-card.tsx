import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

/**
 * The link-preview card (WhatsApp, X, LinkedIn, Google Discover) for the public pages that don't
 * have a verse of their own: the same "pothi" look as the shlok cards, in Rozha One (OFL).
 * English text only: the image renderer can't shape Devanagari conjuncts.
 */
export const OG_SIZE = { width: 1200, height: 630 };

const rozha = await readFile(join(process.cwd(), "assets/fonts/RozhaOne-Regular.ttf"));
const PAPER = "#f4ecdd";
const INK = "#211a14";
const SINDOOR = "#b5361b";
const MUTED = "#6b5d4f";

export function ogCard({ kicker, headline, footer }: { kicker: string; headline: string; footer: string }) {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", padding: 28, backgroundColor: PAPER }}>
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "52px 64px",
            border: `3px solid ${SINDOOR}`,
            color: INK,
            fontFamily: "Rozha One",
          }}
        >
          <div style={{ display: "flex", fontSize: 28, color: SINDOOR, letterSpacing: 6 }}>{kicker.toUpperCase()}</div>
          <div style={{ display: "flex", fontSize: headline.length > 60 ? 62 : 74, lineHeight: 1.12 }}>{headline}</div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", fontSize: 28, color: MUTED }}>
            <span>{footer}</span>
            <span style={{ display: "flex", fontSize: 42, color: INK }}>
              Gita<span style={{ color: SINDOOR }}>·</span>Scroll
            </span>
          </div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: [{ name: "Rozha One", data: rozha, style: "normal", weight: 400 }] },
  );
}
