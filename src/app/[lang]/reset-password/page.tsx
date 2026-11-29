import type { Metadata } from "next";
import { getI18n } from "@/i18n/server";
import { localize } from "@/i18n/config";
import { PageHeader } from "@/components/layout/PageHeader";
import { ResetPasswordScreen } from "@/components/auth/ResetPasswordScreen";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.auth.resetTitle, robots: { index: false } };
}

export default async function ResetPasswordPage() {
  const { lang, t } = await getI18n();
  return (
    <div className="scroll-area h-full overflow-y-auto">
      <PageHeader kicker={t.kicker.reset} title={t.auth.resetTitle} backHref={localize(lang, "/me")} />
      <div className="mx-auto w-full max-w-md">
        <ResetPasswordScreen />
      </div>
    </div>
  );
}
