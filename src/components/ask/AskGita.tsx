"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUp, History, Loader2, Phone, Plus, Trash2 } from "lucide-react";
import type { AskError, AskResponse } from "@/lib/ask/types";
import { MAX_HISTORY_TURNS, MAX_QUESTION_LENGTH, MAX_TURNS_PER_CONVERSATION } from "@/lib/ask/types";
import { askHistory, toHistory, useConversations } from "@/lib/ask/history";
import { useHydrated } from "@/lib/store";
import { fmt, type Lang } from "@/i18n/config";
import { useI18n } from "@/i18n/client";
import { speakerName } from "@/lib/speakers";
import { shlokPath } from "@/lib/paths";
import { toDeva } from "@/lib/devanagari";
import { ShlokText } from "@/components/shlok/ShlokText";
import { Diya, Frame, Ornament } from "@/components/ui/Brand";


interface FormProps {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  busy: boolean;
  label: string;
  placeholder: string;
  rows: number;
  inputRef?: React.Ref<HTMLTextAreaElement>;
  submitLabel: string;
}

function AskForm({ value, onChange, onSubmit, busy, label, placeholder, rows, inputRef, submitLabel }: FormProps) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="rounded-xl border border-line bg-surface p-4 shadow-[0_1px_0_var(--line)] focus-within:border-accent/60"
    >
      <label htmlFor="ask-input" className="eyebrow">
        {label}
      </label>
      <textarea
        id="ask-input"
        ref={inputRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) onSubmit();
        }}
        maxLength={MAX_QUESTION_LENGTH}
        rows={rows}
        disabled={busy}
        placeholder={placeholder}
        className="mt-2 w-full resize-none bg-transparent text-[1.05rem] leading-relaxed placeholder:text-faint focus:outline-none"
      />
      <div className="mt-1 flex items-center justify-between gap-3 border-t border-line pt-3">
        <span className="text-xs tabular-nums text-faint">
          {value.length}/{MAX_QUESTION_LENGTH}
        </span>
        <button
          type="submit"
          disabled={value.trim().length < 3 || busy}
          className="flex items-center gap-1.5 rounded-full bg-accent py-2 pr-4 pl-3.5 text-sm font-semibold text-on-accent transition disabled:opacity-35"
        >
          {busy ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <ArrowUp size={16} aria-hidden />}
          {submitLabel}
        </button>
      </div>
    </form>
  );
}

type Status = { kind: "idle" } | { kind: "loading"; question: string } | { kind: "error"; message: string };

function formatDay(ms: number, labels: { today: string; yesterday: string }, lang: Lang): string {
  const d = new Date(ms);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return labels.today;
  if (d.toDateString() === yesterday.toDateString()) return labels.yesterday;
  return d.toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", { day: "numeric", month: "short" });
}

export function AskGita() {
  const conversations = useConversations();
  const hydrated = useHydrated();
  const { lang, t } = useI18n();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [question, setQuestion] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const lastTurnRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLDivElement>(null);

  const active = activeId ? (conversations.find((c) => c.id === activeId) ?? null) : null;
  const turns = active?.turns ?? [];
  const loading = status.kind === "loading";
  const canFollowUp = turns.length < MAX_TURNS_PER_CONVERSATION;

  async function ask(text: string) {
    const q = text.trim();
    if (q.length < 3 || loading) return;
    setStatus({ kind: "loading", question: q });
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q, lang, history: toHistory(turns, MAX_HISTORY_TURNS) }),
      });
      const data = (await res.json()) as AskResponse | AskError;
      if (!res.ok || "error" in data) {
        setStatus({ kind: "error", message: "error" in data ? data.error : t.ask.genericError });
        return;
      }
      const id = askHistory.addTurn(active?.id ?? null, { question: q, answer: data });
      setActiveId(id);
      setQuestion("");
      setStatus({ kind: "idle" });
      requestAnimationFrame(() => lastTurnRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    } catch {
      setStatus({ kind: "error", message: t.ask.netError });
    }
  }

  function startNew() {
    setActiveId(null);
    setQuestion("");
    setStatus({ kind: "idle" });
    requestAnimationFrame(() => {
      topRef.current?.scrollIntoView({ block: "start" });
      inputRef.current?.focus();
    });
  }

  function open(id: string) {
    setActiveId(id);
    setQuestion("");
    setStatus({ kind: "idle" });
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ block: "start" }));
  }

  const pending = status.kind === "loading" && (
    <div className="fade-up space-y-4">
      {active && <blockquote className="border-l-2 border-line pl-4 text-muted italic">&ldquo;{status.question}&rdquo;</blockquote>}
      <div className="flex flex-col items-center py-10 text-center" role="status">
        <Diya size={52} />
        <p className="mt-4 font-display text-xl">{t.ask.loadingTitle}</p>
        <p className="mt-1 text-sm text-muted">{t.ask.loadingText}</p>
      </div>
    </div>
  );

  const error = status.kind === "error" && (
    <p role="alert" className="rounded-lg border border-accent/40 bg-accent-soft p-4 text-sm">
      {status.message}
    </p>
  );

  // ---------- A conversation is open: the thread, then "Aage poochho" ----------
  if (active) {
    return (
      <div ref={topRef} className="scroll-mt-40 space-y-8 px-5 pt-5 pb-12">
        {turns.map((t, i) => (
          <div key={t.at} ref={i === turns.length - 1 ? lastTurnRef : undefined} className="scroll-mt-40">
            {i > 0 && <Ornament className="mx-auto mb-8 text-accent/50" />}
            <Answer question={t.question} answer={t.answer} />
          </div>
        ))}

        {pending}
        {error}

        {!loading &&
          (canFollowUp ? (
            <AskForm
              value={question}
              onChange={setQuestion}
              onSubmit={() => ask(question)}
              busy={loading}
              label={t.ask.followLabel}
              placeholder={t.ask.followPlaceholder}
              rows={2}
              inputRef={inputRef}
              submitLabel={t.ask.submit}
            />
          ) : (
            <p className="text-center text-sm text-muted">{t.ask.longThread}</p>
          ))}

        <button
          type="button"
          onClick={startNew}
          className="mx-auto flex items-center gap-2 rounded-full border border-line bg-surface px-5 py-2.5 text-sm font-semibold"
        >
          <Plus size={15} aria-hidden /> {t.ask.newQuestion}
        </button>
      </div>
    );
  }

  // ---------- New question ----------
  return (
    <div ref={topRef} className="px-5 pt-5 pb-12">
      <AskForm
        value={question}
        onChange={setQuestion}
        onSubmit={() => ask(question)}
        busy={loading}
        label={t.ask.label}
        placeholder={t.ask.placeholder}
        rows={4}
        inputRef={inputRef}
        submitLabel={t.ask.submit}
      />

      {(pending || error) && <div className="mt-5">{pending || error}</div>}

      {status.kind !== "loading" && (
        <section className="mt-8">
          <h2 className="eyebrow">{t.ask.examplesHeading}</h2>
          <ul className="mt-2 divide-y divide-line border-y border-line">
            {t.ask.examples.map((ex) => (
              <li key={ex}>
                <button
                  type="button"
                  onClick={() => {
                    setQuestion(ex);
                    ask(ex);
                  }}
                  className="group flex w-full items-center justify-between gap-3 py-3 text-left hover:text-accent"
                >
                  <span>&ldquo;{ex}&rdquo;</span>
                  <ArrowRight size={16} className="shrink-0 text-faint group-hover:text-accent" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {hydrated && conversations.length > 0 && status.kind !== "loading" && (
        <section className="mt-9" aria-labelledby="history-h">
          <div className="flex items-baseline justify-between">
            <h2 id="history-h" className="eyebrow">
              {t.ask.history}
            </h2>
            <button
              type="button"
              onClick={() => {
                if (confirm(t.ask.clearConfirm)) askHistory.clear();
              }}
              className="text-xs font-medium text-muted underline decoration-line underline-offset-4 hover:text-ink"
            >
              {t.ask.clearAll}
            </button>
          </div>
          <ul className="mt-2 divide-y divide-line border-y border-line">
            {conversations.map((c) => (
              <li key={c.id} className="flex items-center gap-2">
                <button type="button" onClick={() => open(c.id)} className="group min-w-0 flex-1 py-3 text-left">
                  <span className="line-clamp-1 block group-hover:text-accent">{c.turns[0].question}</span>
                  <span className="mt-0.5 flex items-center gap-1.5 text-xs text-faint">
                    <History size={12} aria-hidden /> {formatDay(c.updatedAt, { today: t.me.today, yesterday: t.ask.yesterday }, lang)}
                    {c.turns.length > 1 && <span>· {fmt(t.ask.questions, { n: c.turns.length })}</span>}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => askHistory.remove(c.id)}
                  aria-label={t.ask.deleteOne}
                  className="rounded-full p-2 text-faint hover:bg-surface-2 hover:text-ink"
                >
                  <Trash2 size={15} aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="mt-6 text-sm leading-relaxed text-muted">{t.ask.privacy}</p>
    </div>
  );
}

function Answer({ question, answer }: { question: string; answer: AskResponse }) {
  const { lang, t } = useI18n();
  return (
    <div className="fade-up space-y-7">
      <blockquote className="border-l-2 border-line pl-4 text-muted italic">&ldquo;{question}&rdquo;</blockquote>

      {answer.crisis && (
        <section role="alert" className="rounded-xl border-2 border-accent bg-accent-soft p-5">
          <h2 className="font-display text-2xl">{t.ask.crisisTitle}</h2>
          <p className="mt-1 text-sm">{t.ask.crisisText}</p>
          <div className="mt-4 flex flex-col gap-2">
            <a href="tel:14416" className="flex items-center justify-center gap-2 rounded-full bg-accent px-5 py-3 font-semibold text-on-accent">
              <Phone size={16} aria-hidden /> Tele-MANAS · 14416
            </a>
            <a href="tel:112" className="flex items-center justify-center gap-2 rounded-full border border-line bg-surface px-5 py-3 font-semibold">
              <Phone size={16} aria-hidden /> {t.ask.emergency}
            </a>
          </div>
        </section>
      )}

      <section>
        <h2 className="eyebrow text-accent">{t.ask.guidance}</h2>
        <p className="mt-2 text-[1.1rem] leading-relaxed whitespace-pre-line">{answer.guidance}</p>
      </section>

      {answer.results.length > 0 && (
        <section>
          <Ornament className="mx-auto text-accent/60" />
          <h2 className="eyebrow mt-5">{t.ask.shloks}</h2>
          <div className="mt-3 space-y-4">
            {answer.results.map(({ shlok, why }) => (
              <article key={shlok.id} className="relative rounded-sm bg-surface px-5 pt-7 pb-5 shadow-[0_1px_0_var(--line)]">
                <Frame inset={5} />
                <p className="relative mb-3 text-center text-xs text-muted">
                  <span lang="sa" className="font-sanskrit text-accent">
                    {toDeva(shlok.id)}
                  </span>{" "}
                  · {speakerName(shlok.speaker, lang)}
                </p>
                <ShlokText shlok={shlok} size="sm" className="relative" />
                <p className="relative mt-4 text-center font-display text-xl leading-snug">{shlok.lesson}</p>
                {why && (
                  <p className="relative mt-4 border-t border-line pt-3 text-sm leading-relaxed text-muted">
                    <span className="font-semibold text-ink">{t.ask.forYou}</span>
                    {why}
                  </p>
                )}
                <Link href={shlokPath(shlok, lang)} className="relative mt-4 flex items-center justify-center gap-1 text-sm font-semibold text-accent">
                  {t.ask.readFull} <ArrowRight size={15} aria-hidden />
                </Link>
              </article>
            ))}
          </div>
        </section>
      )}

      {answer.source === "offline" && (
        <p className="text-center text-xs text-faint">{t.ask.offlineNote}</p>
      )}
    </div>
  );
}
