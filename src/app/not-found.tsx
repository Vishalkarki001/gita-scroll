import Link from "next/link";
import { Diya, Ornament } from "@/components/ui/Brand";

export default function NotFound() {
  return (
    <div className="flex h-full flex-col items-center justify-center px-10 text-center">
      <Diya size={56} lit={false} />
      <p lang="sa" className="font-sanskrit mt-6 text-accent">
        पृष्ठ नहीं मिला
      </p>
      <h1 className="mt-1 font-display text-3xl">Yeh panna nahi mila</h1>
      <Ornament className="my-4 text-accent/60" />
      <p className="max-w-xs text-muted">Shayad yeh adhyay abhi aaya nahi hai, ya link galat hai. Tab tak feed pe chalo.</p>
      <Link href="/" className="mt-7 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent">
        Feed pe chalo
      </Link>
    </div>
  );
}
