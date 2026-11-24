import { ShlokFeed } from "@/components/feed/ShlokFeed";
import { getForYouFeed } from "@/lib/gita";

export default function HomePage() {
  return <ShlokFeed shloks={getForYouFeed()} feedKey="for-you" title="Gita Scroll" subtitle="Swipe karo, seekho" brand />;
}
