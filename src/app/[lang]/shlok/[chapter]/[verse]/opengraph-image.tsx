import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { getAllShloks, getShlok, speakerName } from "@/lib/gita";
import { isLang } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";

/** WhatsApp / Twitter link preview for every shlok — same "pothi" look as the app, in Rozha One (OFL, assets/fonts). */
export const alt = "Bhagavad Gita shlok";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return getAllShloks().map((s) => ({ chapter: String(s.chapter), verse: String(s.verse) }));
}

// Read once at module load (not per request), as the Next.js docs recommend for ImageResponse fonts.
const rozha = await readFile(join(process.cwd(), "assets/fonts/RozhaOne-Regular.ttf"));

const PAPER = "#f4ecdd";
const INK = "#211a14";
const SINDOOR = "#b5361b";
const MUTED = "#6b5d4f";

export default async function Image({ params }: { params: Promise<{ lang: string; chapter: string; verse: string }> }) {
  const { lang: rawLang, chapter, verse } = await params;
  // The image renderer (Satori) can't shape Devanagari conjuncts (तुम्हारे → तुम्‌हारे), so Hindi pages get
  // the Roman-script (Hinglish) card. The link preview's title and description stay in Hindi.
  const requested = isLang(rawLang) ? rawLang : "hl";
  const lang = requested === "hi" ? "hl" : requested;
  const t = getDict(lang);
  const shlok = getShlok(Number(chapter), Number(verse), lang);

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
          <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 28, color: SINDOOR, letterSpacing: 6 }}>
            BHAGAVAD GITA {shlok ? shlok.id : ""}
          </div>
          <div style={{ display: "flex", fontSize: 70, lineHeight: 1.12 }}>
            {shlok ? shlok.lesson : t.meta.siteTitle}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", fontSize: 28, color: MUTED }}>
            <span>{shlok ? t.common.uvacha.replace("{name}", speakerName(shlok.speaker, lang)) : t.actions.cardFooter}</span>
            <span style={{ display: "flex", fontSize: 42, color: INK }}>
              Gita<span style={{ color: SINDOOR }}>·</span>Scroll
            </span>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Rozha One", data: rozha, style: "normal", weight: 400 }] },
  );
}
