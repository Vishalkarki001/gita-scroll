"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Route } from "next";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ArrowUp, History, Loader2, MessageCircle, Phone, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { MAX_QUESTION_LENGTH, type AskAnswer, type AskUsage, type ChatList, type ChatSummary } from "@/lib/ask/types";
import { askApi, forgetLegacyHistory, type Result } from "@/lib/ask/chats";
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

function formatDay(iso: string, labels: { today: string; yesterday: string }, lang: Lang): string {
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return labels.today;
  if (d.toDateString() === yesterday.toDateString()) return labels.yesterday;
  return d.toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", { day: "numeric", month: "short" });
}

/** An open conversation: saved turns (answer null = never arrived). */
interface OpenChat {
  id: string | null;
  turns: { key: string; question: string; answer: AskAnswer | null }[];
  loading: boolean;
}

/**
 * "Gita se poochho". Conversations are saved in the member's account (any phone): open an old one
 * to read it or continue it. The database allows a fixed number of questions per day.
 */
export function AskGita() {
  const { lang, t, href } = useI18n();
  const [chats, setChats] = useState<ChatSummary[] | null>(null);
  const [usage, setUsage] = useState<AskUsage | null>(null);
  const [listError, setListError] = useState(false);
  const [active, setActive] = useState<OpenChat | null>(null);
  const [question, setQuestion] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const lastTurnRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLDivElement>(null);

  const loading = status.kind === "loading";
  const left = usage ? Math.max(0, usage.limit - usage.used) : null;
  const outOfQuestions = left === 0;

  const router = useRouter();
  // Session ended while the page was open: log in again and come back here.
  const toLogin = useCallback(() => {
    router.push(`${href("/login")}?next=${encodeURIComponent(window.location.pathname)}` as Route);
  }, [href, router]);

  const applyList = useCallback(
    (r: Result<ChatList>) => {
      if (r.ok) {
        setChats(r.data.chats);
        setUsage(r.data.usage);
        setListError(false);
      } else if (r.error.code === "login") toLogin();
      else setListError(true);
    },
    [toLogin],
  );

  const refreshList = useCallback(() => {
    void askApi.list(lang, t.ask.netError).then(applyList);
  }, [lang, t.ask.netError, applyList]);

  useEffect(() => {
    forgetLegacyHistory();
    let cancelled = false;
    askApi.list(lang, t.ask.netError).then((r) => {
      if (!cancelled) applyList(r);
    });
    return () => {
      cancelled = true;
    };
  }, [lang, t.ask.netError, applyList]);

  async function ask(text: string) {
    const q = text.trim();
    if (q.length < 3 || loading || outOfQuestions) return;
    setStatus({ kind: "loading", question: q });
    const r = await askApi.ask(q, active?.id ?? null, lang, t.ask.netError);
    if (!r.ok) {
      if (r.error.code === "login") return toLogin();
      if (r.error.usage) setUsage(r.error.usage);
      setStatus({ kind: "error", message: r.error.error || t.ask.genericError });
      return;
    }
    const { chatId, usage: nextUsage, ...answer } = r.data;
    setUsage(nextUsage);
    setActive((prev) => ({
      id: chatId,
      loading: false,
      turns: [...(prev?.id === chatId ? prev.turns : []), { key: `${Date.now()}`, question: q, answer }],
    }));
    setQuestion("");
    setStatus({ kind: "idle" });
    refreshList();
    requestAnimationFrame(() => lastTurnRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  function startNew() {
    setActive(null);
    setQuestion("");
    setStatus({ kind: "idle" });
    requestAnimationFrame(() => {
      topRef.current?.scrollIntoView({ block: "start" });
      inputRef.current?.focus();
    });
  }

  async function open(id: string) {
    setActive({ id, turns: [], loading: true });
    setQuestion("");
    setStatus({ kind: "idle" });
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ block: "start" }));
    const r = await askApi.open(id, lang, t.ask.netError);
    if (!r.ok) {
      if (r.error.code === "login") return toLogin();
      setActive(null);
      toast.error(r.error.error);
      return;
    }
    setActive((prev) =>
      prev?.id === id ? { id, loading: false, turns: r.data.turns.map((x) => ({ key: String(x.id), question: x.question, answer: x.answer })) } : prev,
    );
  }

  async function remove(id: string) {
    const r = await askApi.remove(id, lang, t.ask.netError);
    if (!r.ok) return void toast.error(r.error.error);
    setChats((list) => list?.filter((c) => c.id !== id) ?? list);
  }

  async function clearAll() {
    if (!confirm(t.ask.clearConfirm)) return;
    const r = await askApi.clearAll(lang, t.ask.netError);
    if (!r.ok) return void toast.error(r.error.error);
    setChats([]);
  }

  const usageLine = left !== null && (
    <p className={`flex items-center gap-1.5 text-xs ${outOfQuestions ? "font-semibold text-accent" : "text-muted"}`} role="status">
      <MessageCircle size={13} aria-hidden />
      {outOfQuestions ? t.ask.usageNone : fmt(t.ask.usageLeft, { n: left })}
    </p>
  );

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
        {active.loading && (
          <p className="flex items-center justify-center gap-2 py-10 text-sm text-muted" role="status">
            <Loader2 size={16} className="animate-spin" aria-hidden /> {t.ask.loadingText}
          </p>
        )}
        {active.turns.map((turn, i) => (
          <div key={turn.key} ref={i === active.turns.length - 1 ? lastTurnRef : undefined} className="scroll-mt-40">
            {i > 0 && <Ornament className="mx-auto mb-8 text-accent/50" />}
            {turn.answer ? (
              <Answer question={turn.question} answer={turn.answer} />
            ) : (
              <blockquote className="border-l-2 border-line pl-4 text-muted italic">&ldquo;{turn.question}&rdquo;</blockquote>
            )}
          </div>
        ))}

        {pending}
        {error}

        {!loading && !active.loading && (
          <div className="space-y-2">
            <AskForm
              value={question}
              onChange={setQuestion}
              onSubmit={() => ask(question)}
              busy={loading || outOfQuestions}
              label={t.ask.followLabel}
              placeholder={t.ask.followPlaceholder}
              rows={2}
              inputRef={inputRef}
              submitLabel={t.ask.submit}
            />
            {usageLine}
          </div>
        )}

        <button
          type="button"
          onClick={startNew}
          className="mx-auto flex items-center gap-2 rounded-full border border-line bg-surface px-5 py-2.5 text-sm font-semibold hover:border-accent/50"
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
        busy={loading || outOfQuestions}
        label={t.ask.label}
        placeholder={t.ask.placeholder}
        rows={4}
        inputRef={inputRef}
        submitLabel={t.ask.submit}
      />
      <div className="mt-2">{usageLine}</div>

      {(pending || error) && <div className="mt-5">{pending || error}</div>}

      {status.kind !== "loading" && chats && chats.length > 0 && (
        <section className="mt-8" aria-labelledby="history-h">
          <div className="flex items-baseline justify-between">
            <h2 id="history-h" className="eyebrow">
              {t.ask.history}
            </h2>
            <button
              type="button"
              onClick={() => void clearAll()}
              className="text-xs font-medium text-muted underline decoration-line underline-offset-4 hover:text-ink"
            >
              {t.ask.clearAll}
            </button>
          </div>
          <ul className="mt-2 divide-y divide-line border-y border-line">
            {chats.map((c) => (
              <li key={c.id} className="flex items-center gap-2">
                <button type="button" onClick={() => void open(c.id)} className="group min-w-0 flex-1 py-3 text-left" title={t.ask.continueChat}>
                  <span className="line-clamp-1 block group-hover:text-accent">{c.title}</span>
                  <span className="mt-0.5 flex items-center gap-1.5 text-xs text-faint">
                    <History size={12} aria-hidden /> {formatDay(c.updatedAt, { today: t.me.today, yesterday: t.ask.yesterday }, lang)}
                    {c.questions > 1 && <span>· {fmt(t.ask.questions, { n: c.questions })}</span>}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => void remove(c.id)}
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
      {listError && <p className="mt-6 text-sm text-muted">{t.ask.loadError}</p>}

      {status.kind !== "loading" && !outOfQuestions && (
        <section className="mt-8">
          <h2 className="eyebrow">{t.ask.examplesHeading}</h2>
          <ul className="mt-2 divide-y divide-line border-y border-line">
            {t.ask.examples.map((ex) => (
              <li key={ex}>
                <button
                  type="button"
                  onClick={() => {
                    setQuestion(ex);
                    void ask(ex);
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

      <p className="mt-6 text-sm leading-relaxed text-muted">{t.ask.privacy}</p>
    </div>
  );
}

function Answer({ question, answer }: { question: string; answer: AskAnswer }) {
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
