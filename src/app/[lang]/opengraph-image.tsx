import { ogCard, OG_SIZE } from "@/lib/og-card";

/** Default link preview for every page without a card of its own (landing, library hub, login). */
export const alt = "Gita Scroll — the Bhagavad Gita, one reel at a time";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogCard({
    kicker: "Bhagavad Gita · all 700 verses",
    headline: "The whole Gita, as easy as scrolling reels",
    footer: "Sanskrit · simple English & Hindi · free",
  });
}
