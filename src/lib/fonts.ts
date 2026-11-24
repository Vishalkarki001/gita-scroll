import { Mukta, Rozha_One, Tiro_Devanagari_Sanskrit } from "next/font/google";

/** Body + UI text (Latin + Devanagari) — by Ek Type, an Indian type foundry. */
export const uiFont = Mukta({
  variable: "--font-mukta",
  subsets: ["latin", "devanagari"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

/** Display headings — high-contrast, Indian print-poster style. */
export const displayFont = Rozha_One({
  variable: "--font-rozha",
  subsets: ["latin", "devanagari"],
  weight: "400",
  display: "swap",
});

/** Sanskrit shlok text */
export const sanskritFont = Tiro_Devanagari_Sanskrit({
  variable: "--font-tiro",
  subsets: ["devanagari", "latin"],
  weight: "400",
  display: "swap",
});
