import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { AskGita } from "@/components/ask/AskGita";

export const metadata: Metadata = {
  title: "Gita se poochho",
  description: "Apni problem likho — Bhagavad Gita ke sahi shlok aur simple Hinglish guidance pao.",
};

export default function AskPage() {
  return (
    <div className="scroll-area h-full overflow-y-auto">
      <PageHeader kicker="प्रश्न" title="Gita se poochho" subtitle="Jo mann mein hai, likh do. Gita raasta dikhayegi." />
      <AskGita />
    </div>
  );
}
