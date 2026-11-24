import type { Metadata, Viewport } from "next";
import { BottomNav } from "@/components/layout/BottomNav";
import { ServiceWorkerRegister } from "@/components/pwa/ServiceWorkerRegister";
import { sanskritFont, uiFont } from "@/lib/fonts";
import { SITE } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} — Bhagavad Gita, reels ki tarah`,
    template: `%s · ${SITE.name}`,
  },
  description: SITE.description,
  applicationName: SITE.name,
  appleWebApp: { capable: true, title: SITE.name, statusBarStyle: "black-translucent" },
  openGraph: { siteName: SITE.name, type: "website", locale: "hi_IN" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#0b0814",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="hi-Latn" className={`${uiFont.variable} ${sanskritFont.variable} h-full antialiased`}>
      <body className="h-dvh overflow-hidden font-sans">
        <div className="mx-auto flex h-full max-w-md flex-col bg-night shadow-2xl shadow-black">
          <main className="relative min-h-0 flex-1">{children}</main>
          <BottomNav />
        </div>
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
