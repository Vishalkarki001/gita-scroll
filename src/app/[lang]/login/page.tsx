import type { Metadata } from "next";
import { Suspense } from "react";
import { getI18n } from "@/i18n/server";
import { localize } from "@/i18n/config";
import { PageHeader } from "@/components/layout/PageHeader";
import { LoginScreen } from "@/components/auth/LoginScreen";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.auth.tabLogin, robots: { index: false } };
}

export default async function LoginPage() {
  const { lang, t } = await getI18n();
  return (
    <div className="scroll-area h-full overflow-y-auto">
      <PageHeader kicker="प्रवेश" title={t.account.signedOutTitle} backHref={localize(lang, "/me")} />
      {/* The form reads ?next / ?error in the browser; the page itself stays static. */}
      <Suspense>
        <LoginScreen />
      </Suspense>
    </div>
  );
}
