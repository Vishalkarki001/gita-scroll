import { ogCard, OG_SIZE } from "@/lib/og-card";

export const alt = "About Gita Scroll";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogCard({ kicker: "About Gita Scroll", headline: "The Bhagavad Gita, explained simply — one verse at a time", footer: "Sanskrit · simple English & Hindi · free" });
}
