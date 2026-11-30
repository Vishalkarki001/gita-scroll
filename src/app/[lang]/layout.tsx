import type { Metadata, Viewport } from "next";
import { BottomNav } from "@/components/layout/BottomNav";
import { SideNav } from "@/components/layout/SideNav";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { ThemeWatcher } from "@/components/layout/ThemeWatcher";
import { ServiceWorkerRegister } from "@/components/pwa/ServiceWorkerRegister";
import { InstallBanner } from "@/components/pwa/InstallBanner";
import { displayFont, sanskritFont, uiFont } from "@/lib/fonts";
import { SITE } from "@/lib/site";
import { THEME_COLORS, THEME_SCRIPT } from "@/lib/theme";
import { LANGS, LANG_META, localize } from "@/i18n/config";
import { getI18n, getLang } from "@/i18n/server";
import { I18nProvider } from "@/i18n/client";
import { AccountBoot } from "@/components/account/AccountBoot";
import { Toaster } from "@/components/ui/sonner";
import "../globals.css";

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const { lang, t } = await getI18n();
  return {
    metadataBase: new URL(SITE.url),
    title: { default: t.meta.siteTitle, template: `%s · ${SITE.name}` },
    description: t.meta.siteDescription,
    applicationName: SITE.name,
    appleWebApp: { capable: true, title: SITE.name, statusBarStyle: "default" },
    openGraph: { siteName: SITE.name, type: "website", locale: LANG_META[lang].ogLocale },
    formatDetection: { telephone: false },
    // Search Console / Bing Webmaster ownership checks: set these in Vercel (no code change needed).
    verification: {
      google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
      other: process.env.BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION } : undefined,
    },
    alternates: {
      canonical: localize(lang, "/"),
      languages: { en: "/", hi: "/hi", "x-default": "/" },
    },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: THEME_COLORS.light },
    { media: "(prefers-color-scheme: dark)", color: THEME_COLORS.dark },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const lang = await getLang();
  return (
    <html
      lang={LANG_META[lang].htmlLang}
      suppressHydrationWarning
      className={`${uiFont.variable} ${displayFont.variable} ${sanskritFont.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="paper h-dvh overflow-clip font-sans text-[15px]">
        <I18nProvider lang={lang}>
          {/* Phones: one column + bottom bar. Tablets/desktops: side bar + wide content. */}
          <SidebarProvider>
            <SideNav />
            <SidebarInset>
              <main className="relative min-h-0 flex-1">{children}</main>
              <BottomNav />
            </SidebarInset>
          </SidebarProvider>
          <ThemeWatcher />
          <ServiceWorkerRegister />
          <InstallBanner />
          <AccountBoot />
          <Toaster />
        </I18nProvider>
      </body>
    </html>
  );
}
