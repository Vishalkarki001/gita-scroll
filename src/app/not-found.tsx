import Link from "next/link";

export default function NotFound() {
  return (
    <div className="card-glow flex h-full flex-col items-center justify-center gap-4 px-10 text-center">
      <p className="text-5xl" aria-hidden>
        🪔
      </p>
      <h1 className="text-xl font-semibold">Yeh page nahi mila</h1>
      <p className="text-sm text-cream/60">Shayad yeh adhyay abhi aaya nahi hai. Tab tak feed pe chalo.</p>
      <Link href="/" className="rounded-full bg-saffron px-5 py-2.5 text-sm font-semibold text-night">
        Feed pe chalo
      </Link>
    </div>
  );
}
