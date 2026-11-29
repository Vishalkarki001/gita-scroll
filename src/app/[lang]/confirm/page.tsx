import type { Metadata } from "next";
import { Suspense } from "react";
import { getI18n } from "@/i18n/server";
import { PageHeader } from "@/components/layout/PageHeader";
import { ConfirmScreen } from "@/components/auth/ConfirmScreen";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.confirm.button, robots: { index: false } };
}

/** Email links land here; nothing is verified until the person presses "Continue" (see api/auth/callback). */
export default async function ConfirmPage() {
  const { t } = await getI18n();
  return (
    <div className="scroll-area h-full overflow-y-auto">
      <PageHeader kicker={t.confirm.kicker} title="Gita Scroll" minimal />
      <div className="mx-auto w-full max-w-md">
        <Suspense>
          <ConfirmScreen />
        </Suspense>
      </div>
    </div>
  );
}
