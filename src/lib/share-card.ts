"use client";

import type { Shlok } from "@/types/gita";
import { displayFont, sanskritFont, uiFont } from "./fonts";
import { toDeva } from "./devanagari";

/**
 * Renders a 1080×1920 story image of a shlok on a <canvas>, entirely in the browser —
 * styled like a page from a hand-written pothi (paper, black ink, sindoor-red verse number).
 * Made for WhatsApp status / Instagram stories.
 */

const W = 1080;
const H = 1920;
const PAD = 120;
const MAX_W = W - PAD * 2;

const PAPER = "#f4ecdd";
const INK = "#211a14";
const MUTED = "#6b5d4f";
const SINDOOR = "#b5361b";
const GOLD = "#b7791f";

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  // Keep a closing danda glued to the last word (NBSP), and split on normal spaces only.
  const words = text.replace(/ (॥|।)/gu, " $1").split(/ +/);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function clamp(lines: string[], max: number): string[] {
  if (lines.length <= max) return lines;
  const out = lines.slice(0, max);
  out[max - 1] = out[max - 1].replace(/\s*\S+$/, "") + "…";
  return out;
}

/** Fine paper grain + soft vignette. */
function paper(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, W, H);
  const img = ctx.getImageData(0, 0, W, H);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (Math.random() - 0.5) * 14;
    d[i] += n;
    d[i + 1] += n;
    d[i + 2] += n * 0.8;
  }
  ctx.putImageData(img, 0, 0);
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.75);
  v.addColorStop(0, "rgba(120,80,40,0)");
  v.addColorStop(1, "rgba(120,80,40,0.18)");
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);
}

function frame(ctx: CanvasRenderingContext2D) {
  ctx.strokeStyle = SINDOOR;
  ctx.globalAlpha = 0.7;
  ctx.lineWidth = 3;
  ctx.strokeRect(56, 56, W - 112, H - 112);
  ctx.lineWidth = 1.2;
  ctx.strokeRect(72, 72, W - 144, H - 144);
  ctx.globalAlpha = 1;
  ctx.fillStyle = SINDOOR;
  for (const [x, y] of [
    [56, 56],
    [W - 56, 56],
    [56, H - 56],
    [W - 56, H - 56],
  ]) {
    ctx.beginPath();
    ctx.arc(x, y, 9, 0, Math.PI * 2);
    ctx.fill();
  }
}

function ornament(ctx: CanvasRenderingContext2D, y: number) {
  const cx = W / 2;
  ctx.strokeStyle = SINDOOR;
  ctx.fillStyle = SINDOOR;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 170, y);
  ctx.lineTo(cx - 34, y);
  ctx.moveTo(cx + 34, y);
  ctx.lineTo(cx + 170, y);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx, y - 13);
  ctx.lineTo(cx + 13, y);
  ctx.lineTo(cx, y + 13);
  ctx.lineTo(cx - 13, y);
  ctx.closePath();
  ctx.fill();
}

/** Card text in the reader's language: header "Adhyay 2 · Shlok 47 · Shri Krishna uvācha", footer "Roz ek shlok". */
export interface ShareCardLabels {
  header: string;
  footer: string;
}

export async function renderShareCard(shlok: Shlok, labels: ShareCardLabels): Promise<Blob> {
  const sa = sanskritFont.style.fontFamily;
  const ui = uiFont.style.fontFamily;
  const disp = displayFont.style.fontFamily;
  await Promise.all([
    document.fonts.load(`60px ${sa}`, "कर्म॥"),
    document.fonts.load(`70px ${disp}`, "A"),
    document.fonts.load(`400 38px ${ui}`, "A"),
    document.fonts.load(`600 34px ${ui}`, "A"),
  ]);

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Canvas not supported");

  paper(ctx);
  frame(ctx);

  ctx.textAlign = "center";
  ctx.textBaseline = "top";

  // Header
  ctx.fillStyle = SINDOOR;
  ctx.font = `46px ${sa}`;
  ctx.fillText("॥ श्रीमद्भगवद्गीता ॥", W / 2, 150);
  ctx.fillStyle = MUTED;
  ctx.font = `400 34px ${ui}`;
  ctx.fillText(labels.header, W / 2, 222);

  // Measure blocks
  ctx.font = `58px ${sa}`;
  const marker = `॥${toDeva(shlok.verse)}॥`;
  const lastIdx = shlok.sanskrit.length - 1;
  // The red verse number is part of the last line while wrapping, so its width is counted.
  const sanskrit = shlok.sanskrit.map((l, i) => (i === lastIdx ? `${l.replace(/\s*॥\s*$/u, "")}\u00a0${marker}` : l));
  const sLines = sanskrit.flatMap((l) => wrap(ctx, l, MAX_W));

  ctx.font = `70px ${disp}`;
  const lessonLines = clamp(wrap(ctx, shlok.lesson, MAX_W), 4);
  ctx.font = `400 38px ${ui}`;
  const meaningLines = clamp(wrap(ctx, shlok.meaning, MAX_W - 20), 6);

  const sLH = 96;
  const lLH = 84;
  const mLH = 56;
  const total = sLines.length * sLH + 120 + lessonLines.length * lLH + 56 + meaningLines.length * mLH;
  const top = 320;
  const bottom = H - 300;
  let y = top + Math.max(0, (bottom - top - total) / 2);

  // Sanskrit (last line ends with the red verse number)
  ctx.font = `58px ${sa}`;
  sLines.forEach((line, i) => {
    if (i === sLines.length - 1 && line.endsWith(marker)) {
      const text = line.slice(0, -marker.length);
      const wText = ctx.measureText(text).width;
      const wMark = ctx.measureText(marker).width;
      const start = W / 2 - (wText + wMark) / 2;
      ctx.textAlign = "left";
      ctx.fillStyle = INK;
      ctx.fillText(text, start, y);
      ctx.fillStyle = SINDOOR;
      ctx.fillText(marker, start + wText, y);
      ctx.textAlign = "center";
    } else {
      ctx.fillStyle = INK;
      ctx.fillText(line, W / 2, y);
    }
    y += sLH;
  });

  y += 40;
  ornament(ctx, y + 10);
  y += 80;

  ctx.font = `70px ${disp}`;
  ctx.fillStyle = INK;
  for (const line of lessonLines) {
    ctx.fillText(line, W / 2, y);
    y += lLH;
  }
  y += 56;

  ctx.font = `400 38px ${ui}`;
  ctx.fillStyle = MUTED;
  for (const line of meaningLines) {
    ctx.fillText(line, W / 2, y);
    y += mLH;
  }

  // Footer: wordmark + site
  ctx.font = `52px ${disp}`;
  const g = "Gita";
  const s = "Scroll";
  const dot = "·";
  const wG = ctx.measureText(g).width;
  const wD = ctx.measureText(dot).width;
  const wS = ctx.measureText(s).width;
  let x = W / 2 - (wG + wD + wS) / 2;
  const fy = H - 250;
  ctx.textAlign = "left";
  ctx.fillStyle = INK;
  ctx.fillText(g, x, fy);
  x += wG;
  ctx.fillStyle = SINDOOR;
  ctx.fillText(dot, x, fy);
  x += wD;
  ctx.fillStyle = INK;
  ctx.fillText(s, x, fy);
  ctx.textAlign = "center";
  ctx.fillStyle = GOLD;
  ctx.font = `600 30px ${ui}`;
  ctx.fillText(`${labels.footer} · ${window.location.host}`, W / 2, fy + 78);

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not create image"))), "image/png"),
  );
}

/**
 * Opens the native share sheet with the image (mobile), or downloads it (desktop).
 * Returns what happened so the UI can show the right message.
 */
export async function shareShlokImage(
  shlok: Shlok,
  labels: ShareCardLabels,
  url: string,
): Promise<"shared" | "downloaded" | "cancelled"> {
  const blob = await renderShareCard(shlok, labels);
  const file = new File([blob], `gita-${shlok.chapter}-${shlok.verse}.png`, { type: "image/png" });
  const text = `"${shlok.lesson}" — Bhagavad Gita ${shlok.id}\n${url}`;

  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text, title: `Bhagavad Gita ${shlok.id}` });
      return "shared";
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return "cancelled";
      // Fall through to download
    }
  }

  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5_000);
  return "downloaded";
}
