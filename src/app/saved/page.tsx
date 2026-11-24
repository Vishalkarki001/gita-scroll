import type { Metadata } from "next";
import { getAllShloks } from "@/lib/gita";
import { SavedFeed } from "@/components/feed/SavedFeed";

export const metadata: Metadata = { title: "Saved shlok" };

export default function SavedPage() {
  return <SavedFeed all={getAllShloks()} />;
}
