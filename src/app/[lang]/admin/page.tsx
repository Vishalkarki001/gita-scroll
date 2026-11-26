import type { Metadata } from "next";
import { getLang } from "@/i18n/server";
import { localize } from "@/i18n/config";
import { PageHeader } from "@/components/layout/PageHeader";
import { AdminApp } from "@/components/admin/AdminApp";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

/** Admin panel. src/proxy.ts only lets signed-in admins reach it; the data checks again in the database. */
export default async function AdminPage() {
  const lang = await getLang();
  return (
    <div className="scroll-area h-full overflow-y-auto">
      <PageHeader kicker="प्रशासन" title="Admin panel" subtitle="Users, logins aur padhai — sab ek jagah" backHref={localize(lang, "/me")} width="full" />
      <div className="mx-auto w-full max-w-6xl md:px-3">
        <AdminApp />
      </div>
    </div>
  );
}
