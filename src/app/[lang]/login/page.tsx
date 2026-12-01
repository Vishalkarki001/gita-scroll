import type { Metadata } from "next";
import { Suspense } from "react";
import { getI18n } from "@/i18n/server";
import { PageHeader } from "@/components/layout/PageHeader";
import { LoginScreen } from "@/components/auth/LoginScreen";
import { VisitBeacon } from "@/components/public/VisitBeacon";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.auth.tabLogin, robots: { index: false } };
}

export default async function LoginPage() {
  const { t } = await getI18n();
  return (
    <div className="scroll-area h-full overflow-y-auto">
      <VisitBeacon />
      <PageHeader kicker={t.kicker.login} title={t.account.signedOutTitle} minimal />
      {/* The form reads ?next / ?error in the browser; the page itself stays static. */}
      <div className="mx-auto w-full max-w-md">
        <Suspense>
          <LoginScreen />
        </Suspense>
      </div>
    </div>
  );
}
