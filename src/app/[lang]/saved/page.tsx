import type { Metadata } from "next";
import { SavedFeed } from "@/components/feed/SavedFeed";
import { getI18n } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.meta.saved };
}

export default function SavedPage() {
  return <SavedFeed />;
}
