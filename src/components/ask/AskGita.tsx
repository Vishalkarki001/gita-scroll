"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUp, Loader2, Phone, RotateCcw } from "lucide-react";
import type { AskError, AskResponse } from "@/lib/ask/types";
import { MAX_QUESTION_LENGTH } from "@/lib/ask/types";
import { shlokPath } from "@/lib/paths";
import { SPEAKER_NAMES } from "@/lib/speakers";
import { toDeva } from "@/lib/devanagari";
import { ShlokText } from "@/components/shlok/ShlokText";
import { Diya, Frame, Ornament } from "@/components/ui/Brand";

const EXAMPLES = [
  "Exam aa rahe hain aur padhai mein mann nahi lag raha",
  "Breakup ho gaya, kuch achha nahi lag raha",
  "Interview mein baar baar reject ho raha hoon",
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
    <div className="px-5 pt-5 pb-12">
      {state.status !== "done" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(question);
          }}
          className="rounded-xl border border-line bg-surface p-4 shadow-[0_1px_0_var(--line)] focus-within:border-accent/60"
        >
          <label htmlFor="ask-input" className="eyebrow">
            Aapki baat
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
            placeholder="Jaise: Kaam ka bahut stress hai aur samajh nahi aa raha kya karun…"
            className="mt-2 w-full resize-none bg-transparent text-[1.05rem] leading-relaxed placeholder:text-faint focus:outline-none"
          />
          <div className="mt-1 flex items-center justify-between gap-3 border-t border-line pt-3">
            <span className="text-xs tabular-nums text-faint">
              {question.length}/{MAX_QUESTION_LENGTH}
            </span>
            <button
              type="submit"
              disabled={question.trim().length < 3 || state.status === "loading"}
              className="flex items-center gap-1.5 rounded-full bg-accent py-2 pr-4 pl-3.5 text-sm font-semibold text-on-accent transition disabled:opacity-35"
            >
              {state.status === "loading" ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <ArrowUp size={16} aria-hidden />}
              Poochho
            </button>
          </div>
        </form>
      )}

      {state.status === "idle" && (
        <section className="mt-8">
          <h2 className="eyebrow">Ya inme se koi chuno</h2>
          <ul className="mt-2 divide-y divide-line border-y border-line">
            {EXAMPLES.map((ex) => (
              <li key={ex}>
                <button
                  type="button"
                  onClick={() => ask(ex)}
                  className="group flex w-full items-center justify-between gap-3 py-3 text-left hover:text-accent"
                >
                  <span>&ldquo;{ex}&rdquo;</span>
                  <ArrowRight size={16} className="shrink-0 text-faint group-hover:text-accent" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm leading-relaxed text-muted">
            Gita Scroll aapki baat save nahi karta. Jawaab banane ke liye ise AI (Claude) ko bheja jaata hai, isliye naam, number
            jaisi personal details mat likho. Yeh guidance hai, therapy ya medical salah nahi.
          </p>
        </section>
      )}

      {state.status === "loading" && (
        <div className="mt-6 flex flex-col items-center py-12 text-center" role="status">
          <Diya size={52} />
          <p className="mt-4 font-display text-xl">Gita ke panne palat rahe hain…</p>
          <p className="mt-1 text-sm text-muted">Aapke liye sahi shlok dhoondh rahe hain</p>
        </div>
      )}

      {state.status === "error" && (
        <p role="alert" className="mt-5 rounded-lg border border-accent/40 bg-accent-soft p-4 text-sm">
          {state.message}
        </p>
      )}

      {state.status === "done" && <Answer question={question} answer={state.answer} onReset={reset} />}
    </div>
  );
}

function Answer({ question, answer, onReset }: { question: string; answer: AskResponse; onReset: () => void }) {
  return (
    <div className="fade-up space-y-7">
      <blockquote className="border-l-2 border-line pl-4 text-muted italic">&ldquo;{question}&rdquo;</blockquote>

      {answer.crisis && (
        <section role="alert" className="rounded-xl border-2 border-accent bg-accent-soft p-5">
          <h2 className="font-display text-2xl">Aap akele nahi ho</h2>
          <p className="mt-1 text-sm">Abhi kisi se baat karo. Yeh free hai, 24x7, aur poori tarah private.</p>
          <div className="mt-4 flex flex-col gap-2">
            <a href="tel:14416" className="flex items-center justify-center gap-2 rounded-full bg-accent px-5 py-3 font-semibold text-on-accent">
              <Phone size={16} aria-hidden /> Tele-MANAS · 14416
            </a>
            <a href="tel:112" className="flex items-center justify-center gap-2 rounded-full border border-line bg-surface px-5 py-3 font-semibold">
              <Phone size={16} aria-hidden /> Emergency · 112
            </a>
          </div>
        </section>
      )}

      <section>
        <h2 className="eyebrow text-accent">Gita ki raah</h2>
        <p className="mt-2 text-[1.1rem] leading-relaxed whitespace-pre-line">{answer.guidance}</p>
      </section>

      {answer.results.length > 0 && (
        <section>
          <Ornament className="mx-auto text-accent/60" />
          <h2 className="eyebrow mt-5">Aapke liye shlok</h2>
          <div className="mt-3 space-y-4">
            {answer.results.map(({ shlok, why }) => (
              <article key={shlok.id} className="relative rounded-sm bg-surface px-5 pt-7 pb-5 shadow-[0_1px_0_var(--line)]">
                <Frame inset={5} />
                <p className="relative mb-3 text-center text-xs text-muted">
                  <span lang="sa" className="font-sanskrit text-accent">
                    {toDeva(shlok.id)}
                  </span>{" "}
                  · {SPEAKER_NAMES[shlok.speaker]}
                </p>
                <ShlokText shlok={shlok} size="sm" className="relative" />
                <p className="relative mt-4 text-center font-display text-xl leading-snug">{shlok.lesson}</p>
                {why && (
                  <p className="relative mt-4 border-t border-line pt-3 text-sm leading-relaxed text-muted">
                    <span className="font-semibold text-ink">Aapke liye: </span>
                    {why}
                  </p>
                )}
                <Link href={shlokPath(shlok)} className="relative mt-4 flex items-center justify-center gap-1 text-sm font-semibold text-accent">
                  Poora matlab padho <ArrowRight size={15} aria-hidden />
                </Link>
              </article>
            ))}
          </div>
        </section>
      )}

      <button
        type="button"
        onClick={onReset}
        className="mx-auto flex items-center gap-2 rounded-full border border-line bg-surface px-5 py-2.5 text-sm font-semibold"
      >
        <RotateCcw size={15} aria-hidden /> Naya sawaal
      </button>

      {answer.source === "offline" && (
        <p className="text-center text-xs text-faint">Offline mode: aapke mood ke hisaab se prasiddh shlok chune gaye hain.</p>
      )}
    </div>
  );
}
