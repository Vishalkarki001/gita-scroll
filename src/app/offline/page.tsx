import type { Metadata } from "next";
import Link from "next/link";
import { Diya, Ornament } from "@/components/ui/Brand";

export const metadata: Metadata = { title: "Offline", robots: { index: false } };

/** Shown by the service worker when a page isn't cached and there's no internet. */
export default function OfflinePage() {
  return (
    <div className="flex h-full flex-col items-center justify-center px-10 text-center">
      <Diya size={56} />
      <h1 className="mt-6 font-display text-3xl">Internet nahi hai</h1>
      <Ornament className="my-4 text-accent/60" />
      <p className="max-w-xs text-muted">
        Koi baat nahi. Jo shlok aap pehle padh chuke ho, woh offline bhi khulenge. Internet aate hi baaki bhi aa jayenge.
      </p>
      <Link href="/" className="mt-7 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent">
        Feed kholo
      </Link>
    </div>
  );
}
