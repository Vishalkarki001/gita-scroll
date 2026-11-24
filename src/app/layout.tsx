import type { Metadata, Viewport } from "next";
import { BottomNav } from "@/components/layout/BottomNav";
import { ThemeWatcher } from "@/components/layout/ThemeWatcher";
import { ServiceWorkerRegister } from "@/components/pwa/ServiceWorkerRegister";
import { displayFont, sanskritFont, uiFont } from "@/lib/fonts";
import { SITE } from "@/lib/site";
import { THEME_COLORS, THEME_SCRIPT } from "@/lib/theme";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} — Bhagavad Gita, reels ki tarah`,
    template: `%s · ${SITE.name}`,
  },
  description: SITE.description,
  applicationName: SITE.name,
  appleWebApp: { capable: true, title: SITE.name, statusBarStyle: "default" },
  openGraph: { siteName: SITE.name, type: "website", locale: "hi_IN" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: THEME_COLORS.light },
    { media: "(prefers-color-scheme: dark)", color: THEME_COLORS.dark },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="hi-Latn"
      suppressHydrationWarning
      className={`${uiFont.variable} ${displayFont.variable} ${sanskritFont.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="paper h-dvh overflow-hidden font-sans text-[15px]">
        <div className="relative mx-auto flex h-full max-w-md flex-col md:border-x md:border-line">
          <main className="relative min-h-0 flex-1">{children}</main>
          <BottomNav />
        </div>
        <ThemeWatcher />
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
