import type { Metadata } from "next";
import { getAllShloks } from "@/lib/gita";
import { PageHeader } from "@/components/layout/PageHeader";
import { MyJourney } from "@/components/layout/MyJourney";

export const metadata: Metadata = { title: "Meri Yatra" };

export default function MePage() {
  return (
    <div className="scroll-area h-full overflow-y-auto">
      <PageHeader kicker="मेरी यात्रा" title="Meri Yatra" subtitle="Roz thoda, par roz." />
      <MyJourney all={getAllShloks()} />
    </div>
  );
}
