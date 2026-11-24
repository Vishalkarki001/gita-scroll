import type { Metadata } from "next";
import { getAllShloks } from "@/lib/gita";
import { PageHeader } from "@/components/layout/PageHeader";
import { MyJourney } from "@/components/layout/MyJourney";

export const metadata: Metadata = { title: "Meri Yatra" };

export default function MePage() {
  const all = getAllShloks();
  return (
    <div className="h-full overflow-y-auto">
      <PageHeader title="Meri Yatra" subtitle="Aapki Gita progress" />
      <MyJourney all={all} />
    </div>
  );
}
