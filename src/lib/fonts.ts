import { Poppins, Tiro_Devanagari_Sanskrit } from "next/font/google";

/** UI + Hinglish text */
export const uiFont = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

/** Sanskrit shlok text */
export const sanskritFont = Tiro_Devanagari_Sanskrit({
  variable: "--font-tiro",
  subsets: ["devanagari", "latin"],
  weight: "400",
  display: "swap",
});
