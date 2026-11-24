"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Loader2, Phone, RotateCcw, Send, Sparkles } from "lucide-react";
import type { AskError, AskResponse } from "@/lib/ask/types";
import { MAX_QUESTION_LENGTH } from "@/lib/ask/types";
import { shlokPath } from "@/lib/paths";
import { SPEAKER_NAMES } from "@/lib/speakers";
import { ShlokText } from "@/components/shlok/ShlokText";

const EXAMPLES = [
  "Exam aa rahe hain aur padhai mein mann nahi lag raha",
  "Breakup ho gaya, kuch achha nahi lag raha",
  "Job ke interview mein baar baar reject ho raha hoon",
  "Ghar walon pe bahut gussa aata hai",
  "Career ka decision nahi le paa raha",
  "Raat ko overthinking se neend nahi aati",
];

type State =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "done"; answer: AskResponse }
  | { status: "error"; message: string };

export function AskGita() {
  const [question, setQuestion] = useState("");
  const [state, setState] = useState<State>({ status: "idle" });
  const inputRef = useRef<HTMLTextAreaElement>(null);

  async function ask(text: string) {
    const q = text.trim();
    if (q.length < 3 || state.status === "loading") return;
    setQuestion(q);
    setState({ status: "loading" });
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
      });
      const data = (await res.json()) as AskResponse | AskError;
      if (!res.ok || "error" in data) {
        setState({ status: "error", message: "error" in data ? data.error : "Kuch gadbad ho gayi" });
        return;
      }
      setState({ status: "done", answer: data });
    } catch {
      setState({ status: "error", message: "Internet check karo aur dobara try karo" });
    }
  }

  function reset() {
    setQuestion("");
    setState({ status: "idle" });
    requestAnimationFrame(() => inputRef.current?.focus());
  }

  return (
    <div className="space-y-6 px-4 pb-10">
      {state.status !== "done" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(question);
          }}
          className="rounded-3xl bg-night-2 p-4 ring-1 ring-white/10 focus-within:ring-saffron/60"
        >
          <label htmlFor="ask-input" className="sr-only">
            Aapki problem
          </label>
          <textarea
            id="ask-input"
            ref={inputRef}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) ask(question);
            }}
            maxLength={MAX_QUESTION_LENGTH}
            rows={4}
            disabled={state.status === "loading"}
            placeholder="Jo mann mein hai, likh do… jaise 'Kaam ka bahut stress hai aur kuch samajh nahi aa raha'"
            className="w-full resize-none bg-transparent text-[0.95rem] leading-relaxed placeholder:text-cream/35 focus:outline-none"
          />
          <div className="mt-2 flex items-center justify-between gap-3">
            <span className="text-[11px] tabular-nums text-cream/40">
              {question.length}/{MAX_QUESTION_LENGTH}
            </span>
            <button
              type="submit"
              disabled={question.trim().length < 3 || state.status === "loading"}
              className="flex items-center gap-2 rounded-full bg-saffron px-5 py-2.5 text-sm font-semibold text-night transition disabled:opacity-40"
            >
              {state.status === "loading" ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <Send size={16} aria-hidden />}
              Poochho
            </button>
          </div>
        </form>
      )}

      {state.status === "idle" && (
        <section>
          <h2 className="mb-3 text-xs font-semibold tracking-wider text-cream/50 uppercase">Ya inme se chuno</h2>
          <ul className="flex flex-wrap gap-2">
            {EXAMPLES.map((ex) => (
              <li key={ex}>
                <button
                  type="button"
                  onClick={() => ask(ex)}
                  className="rounded-full bg-white/6 px-3.5 py-2 text-left text-sm text-cream/85 ring-1 ring-white/10 transition hover:ring-saffron/50"
                >
                  {ex}
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-xs leading-relaxed text-cream/40">
            Gita Scroll aapki baat save nahi karta. Jawaab banane ke liye ise AI (Claude) ko bheja jaata hai, isliye naam,
            number jaisi personal details mat likho. Yeh guidance hai, therapy ya medical salah nahi.
          </p>
        </section>
      )}

      {state.status === "loading" && (
        <div className="card-glow flex flex-col items-center gap-3 rounded-3xl px-6 py-10 text-center ring-1 ring-white/10" role="status">
          <span className="text-4xl animate-pulse" aria-hidden>
            🪔
          </span>
          <p className="font-medium">Gita mein aapke liye shlok dhoondh rahe hain…</p>
          <p className="text-xs text-cream/50">Bas kuch second</p>
        </div>
      )}

      {state.status === "error" && (
        <p role="alert" className="rounded-2xl bg-lotus/15 p-4 text-sm text-cream ring-1 ring-lotus/40">
          {state.message}
        </p>
      )}

      {state.status === "done" && <Answer question={question} answer={state.answer} onReset={reset} />}
    </div>
  );
}

function Answer({ question, answer, onReset }: { question: string; answer: AskResponse; onReset: () => void }) {
  return (
    <div className="space-y-5">
      <p className="ml-auto w-fit max-w-[85%] rounded-3xl rounded-br-md bg-white/8 px-4 py-3 text-sm text-cream/85">{question}</p>

      {answer.crisis && (
        <section role="alert" className="rounded-3xl bg-lotus/15 p-5 ring-1 ring-lotus/50">
          <h2 className="font-semibold">Aap akele nahi ho 💛</h2>
          <p className="mt-1 text-sm text-cream/80">Abhi kisi se baat karo. Yeh free hai, 24x7, aur poori tarah private.</p>
          <div className="mt-4 flex flex-col gap-2">
            <a href="tel:14416" className="flex items-center justify-center gap-2 rounded-full bg-cream px-5 py-3 text-sm font-semibold text-night">
              <Phone size={16} aria-hidden /> Tele-MANAS: 14416
            </a>
            <a href="tel:112" className="flex items-center justify-center gap-2 rounded-full bg-white/10 px-5 py-3 text-sm font-semibold ring-1 ring-white/15">
              <Phone size={16} aria-hidden /> Emergency: 112
            </a>
          </div>
        </section>
      )}

      <section className="card-glow rounded-3xl p-5 ring-1 ring-saffron/30">
        <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-saffron uppercase">
          <Sparkles size={14} aria-hidden /> Gita ki raah
        </p>
        <p className="mt-2 whitespace-pre-line leading-relaxed text-cream/90">{answer.guidance}</p>
      </section>

      {answer.results.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xs font-semibold tracking-wider text-cream/50 uppercase">Aapke liye shlok</h2>
          {answer.results.map(({ shlok, why }) => (
            <article key={shlok.id} className="rounded-3xl bg-night-2 p-5 ring-1 ring-white/10">
              <p className="mb-4 text-center text-xs text-cream/55">
                {shlok.id} · {SPEAKER_NAMES[shlok.speaker]}
              </p>
              <ShlokText shlok={shlok} />
              <p className="mt-4 text-center font-semibold leading-snug">{shlok.lesson}</p>
              {why && (
                <p className="mt-3 rounded-2xl bg-white/5 p-3 text-sm leading-relaxed text-cream/75">
                  <span className="font-semibold text-saffron">Aapke liye: </span>
                  {why}
                </p>
              )}
              <Link href={shlokPath(shlok)} className="mt-4 flex items-center justify-center gap-1 text-sm font-medium text-saffron">
                Poora matlab padho <ArrowRight size={15} aria-hidden />
              </Link>
            </article>
          ))}
        </section>
      )}

      <button
        type="button"
        onClick={onReset}
        className="mx-auto flex items-center gap-2 rounded-full bg-white/10 px-5 py-2.5 text-sm font-semibold ring-1 ring-white/15"
      >
        <RotateCcw size={15} aria-hidden /> Naya sawaal
      </button>

      {answer.source === "offline" && (
        <p className="text-center text-[11px] text-cream/35">Offline mode: mood ke hisaab se shlok chune gaye hain.</p>
      )}
    </div>
  );
}
