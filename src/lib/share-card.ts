"use client";

import type { Shlok } from "@/types/gita";
import { sanskritFont, uiFont } from "./fonts";

/**
 * Renders a 1080×1920 story-sized image of a shlok on a <canvas>, entirely in the browser.
 * Perfect for WhatsApp status / Instagram stories. Uses the same web fonts as the app,
 * so Devanagari is shaped correctly by the browser.
 */

const W = 1080;
const H = 1920;
const PAD = 96;
const MAX_W = W - PAD * 2;

const SAFFRON = "#f5a524";
const CREAM = "#fbf3e4";

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  // Keep the closing danda glued to the last word (NBSP), and split on normal spaces only.
  const words = text.replace(/ (॥|।)/gu, "\u00a0$1").split(/ +/);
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

interface Block {
  font: string;
  color: string;
  lines: string[];
  lineHeight: number;
  gapAfter: number;
}

export async function renderShareCard(shlok: Shlok, speakerName: string): Promise<Blob> {
  const sanskritFamily = sanskritFont.style.fontFamily;
  const uiFamily = uiFont.style.fontFamily;
  await Promise.all([
    document.fonts.load(`64px ${sanskritFamily}`, "कर्म"),
    document.fonts.load(`600 60px ${uiFamily}`, "A"),
    document.fonts.load(`400 36px ${uiFamily}`, "A"),
  ]);

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not supported");

  // Background: deep night + saffron glow (like a diya in the dark)
  ctx.fillStyle = "#0b0814";
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W / 2, 420, 40, W / 2, 420, 1100);
  glow.addColorStop(0, "rgba(245,165,36,0.35)");
  glow.addColorStop(0.45, "rgba(180,70,40,0.12)");
  glow.addColorStop(1, "rgba(11,8,20,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Frame
  ctx.strokeStyle = "rgba(245,165,36,0.35)";
  ctx.lineWidth = 3;
  ctx.strokeRect(48, 48, W - 96, H - 96);

  ctx.textAlign = "center";
  ctx.textBaseline = "top";

  // Header
  ctx.fillStyle = SAFFRON;
  ctx.font = `600 34px ${uiFamily}`;
  ctx.letterSpacing = "10px";
  ctx.fillText("GITA SCROLL", W / 2, 130);
  ctx.letterSpacing = "0px";
  ctx.fillStyle = "rgba(251,243,228,0.65)";
  ctx.font = `400 34px ${uiFamily}`;
  ctx.fillText(`Adhyay ${shlok.chapter} · Shlok ${shlok.verse} · ${speakerName}`, W / 2, 190);

  // Measure content blocks
  const blocks: Block[] = [];
  ctx.font = `58px ${sanskritFamily}`;
  const sanskritLines = shlok.sanskrit.flatMap((l) => wrap(ctx, l, MAX_W));
  blocks.push({ font: ctx.font, color: CREAM, lines: sanskritLines, lineHeight: 96, gapAfter: 90 });

  ctx.font = `600 62px ${uiFamily}`;
  blocks.push({ font: ctx.font, color: "#ffffff", lines: clamp(wrap(ctx, shlok.lesson, MAX_W), 4), lineHeight: 84, gapAfter: 60 });

  ctx.font = `400 38px ${uiFamily}`;
  blocks.push({ font: ctx.font, color: "rgba(251,243,228,0.72)", lines: clamp(wrap(ctx, shlok.meaning, MAX_W), 7), lineHeight: 58, gapAfter: 0 });

  const ornament = 70;
  const total = blocks.reduce((h, b) => h + b.lines.length * b.lineHeight + b.gapAfter, 0) + ornament;
  const top = 300;
  const bottom = H - 260;
  let y = top + Math.max(0, (bottom - top - total) / 2);

  blocks.forEach((b, i) => {
    ctx.font = b.font;
    ctx.fillStyle = b.color;
    for (const line of b.lines) {
      ctx.fillText(line, W / 2, y);
      y += b.lineHeight;
    }
    if (i === 0) {
      // Ornament between shlok and lesson
      y += 20;
      ctx.fillStyle = SAFFRON;
      ctx.fillRect(W / 2 - 90, y, 180, 3);
      ctx.beginPath();
      ctx.arc(W / 2, y + 1.5, 9, 0, Math.PI * 2);
      ctx.fill();
      y += ornament - 20;
    }
    y += b.gapAfter;
  });

  // Footer
  ctx.fillStyle = "rgba(251,243,228,0.5)";
  ctx.font = `400 32px ${uiFamily}`;
  ctx.fillText("Roz ek shlok · Swipe karo, seekho", W / 2, H - 200);
  ctx.fillStyle = SAFFRON;
  ctx.font = `600 34px ${uiFamily}`;
  ctx.fillText(window.location.host, W / 2, H - 145);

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
  speakerName: string,
  url: string,
): Promise<"shared" | "downloaded" | "cancelled"> {
  const blob = await renderShareCard(shlok, speakerName);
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
