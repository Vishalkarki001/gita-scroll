"use client";

import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { flash } from "@/lib/flash";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Loader2, Mail } from "lucide-react";
import { supabase } from "@/lib/supabase/client";
import { isSupabaseConfigured, safeNext, SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase/env";
import { checkEmail, checkLogin, checkSignup, cleanEmail, cleanName, MIN_PASSWORD } from "@/lib/auth-validation";
import { fmt } from "@/i18n/config";
import { useI18n } from "@/i18n/client";
import { Diya, Frame } from "@/components/ui/Brand";
import { formErrorText, friendlyAuthError } from "./errors";
import { PasswordField, PasswordRules, primaryButton, secondaryButton, TextField } from "./Fields";

type Mode = "login" | "signup" | "forgot" | "check-email" | "reset-sent";

/**
 * Is "Continue with Google" switched on in Supabase? Asked before redirecting, because a disabled
 * provider shows a raw JSON error page instead of the app. (Public endpoint: lists enabled methods.)
 */
async function googleEnabled(): Promise<boolean | null> {
  try {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/settings`, { headers: { apikey: SUPABASE_KEY } });
    if (!res.ok) return null;
    const data = (await res.json()) as { external?: Record<string, boolean> };
    return Boolean(data.external?.google);
  } catch {
    return null;
  }
}

/** Email + password login, sign-up, forgot password and Google — one card, in the reader's language. */
export function LoginScreen() {
  const { t, href } = useI18n();
  const a = t.auth;
  const params = useSearchParams();
  const after = safeNext(params.get("next"), href("/"));

  const [mode, setMode] = useState<Mode>(params.get("mode") === "signup" ? "signup" : "login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState<null | "email" | "google" | "resend">(null);
  // Errors and successes show as toasts (shadcn Sonner).
  const setError = (message: string | null) => {
    if (message) toast.error(message);
  };
  const linkError = params.get("error") ? a.errLink : null;
  useEffect(() => {
    if (linkError) toast.error(linkError, { id: "link-error" });
  }, [linkError]);
  // Fetch the login library while the form is being filled in, so pressing the button isn't slower.
  useEffect(() => {
    if (isSupabaseConfigured) supabase().catch(() => undefined);
  }, []);

  const callback = (to: string) => `${window.location.origin}/api/auth/callback?next=${encodeURIComponent(to)}`;
  const switchMode = (m: Mode) => {
    setMode(m);
  };

  /** Runs an auth call; a thrown error (offline, Supabase down) becomes a friendly message, never a crash. */
  async function guarded(kind: "email" | "google" | "resend", run: () => Promise<void>) {
    setBusy(kind);
    try {
      await run();
    } catch (err) {
      setError(friendlyAuthError(err instanceof Error ? err : null, a));
      setBusy(null);
    }
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError(null);
    await guarded("email", () => submitInner());
  }

  async function submitInner() {
    const mail = cleanEmail(email);

    if (mode === "forgot") {
      const bad = checkEmail(mail);
      if (bad) {
        setBusy(null);
        return setError(formErrorText(bad, a, t.account));
      }
      const { error: err } = await (await supabase()).auth.resetPasswordForEmail(mail, { redirectTo: callback(href("/reset-password")) });
      setBusy(null);
      // Same answer whether or not the email has an account: nobody can use this to find out who uses the app.
      if (err) return setError(friendlyAuthError(err, a));
      toast.success(a.resetSent);
      return setMode("reset-sent");
    }

    const bad = mode === "signup" ? checkSignup(name, mail, password) : checkLogin(mail, password);
    if (bad) {
      setBusy(null);
      return setError(formErrorText(bad, a, t.account, password));
    }

    if (mode === "login") {
      const { error: err } = await (await supabase()).auth.signInWithPassword({ email: mail, password });
      if (err) {
        setBusy(null);
        return setError(friendlyAuthError(err, a));
      }
      flash("success", a.loginSuccess);
      window.location.assign(after);
      return;
    }

    const fullName = cleanName(name);
    const { data, error: err } = await (await supabase()).auth.signUp({
      email: mail,
      password,
      options: { emailRedirectTo: callback(after), data: fullName ? { full_name: fullName } : undefined },
    });
    setBusy(null);
    if (err) return setError(friendlyAuthError(err, a));
    if (data.session) {
      flash("success", a.loginSuccess);
      window.location.assign(after);
      return;
    }
    // Supabase answers "ok" for an email that already has an account but sends nothing; it marks this with no identities.
    if (data.user && data.user.identities?.length === 0) {
      setPassword("");
      setMode("login");
      setError(a.errExists);
      return;
    }
    setPassword("");
    toast.success(a.checkEmailTitle);
    setMode("check-email");
  }

  async function google() {
    if (busy) return;
    setError(null);
    await guarded("google", async () => {
      if ((await googleEnabled()) === false) {
        setBusy(null);
        return setError(a.errGoogleOff);
      }
      const { error: err } = await (await supabase()).auth.signInWithOAuth({ provider: "google", options: { redirectTo: callback(after) } });
      // On success the browser is already leaving for Google; keep the spinner.
      if (err) {
        setBusy(null);
        setError(friendlyAuthError(err, a));
      }
    });
  }

  async function resend() {
    if (busy) return;
    await guarded("resend", async () => {
      const { error: err } = await (await supabase()).auth.resend({ type: "signup", email: cleanEmail(email), options: { emailRedirectTo: callback(after) } });
      setBusy(null);
      if (err) setError(friendlyAuthError(err, a));
      else toast.success(a.resent);
    });
  }

  if (!isSupabaseConfigured) return <p className="px-5 pt-8 text-muted">{a.errGeneric}</p>;

  const sent = mode === "check-email" || mode === "reset-sent";
  const title = mode === "forgot" ? a.forgotTitle : mode === "signup" ? a.signupTitle : a.loginTitle;

  return (
    <div className="px-5 pt-6 pb-12">
      <section className="relative rounded-sm bg-surface px-6 pt-8 pb-6 shadow-[0_1px_0_var(--line)]">
        <Frame inset={6} />
        {sent ? (
          <div className="relative text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-accent-soft text-accent">
              <Mail size={22} aria-hidden />
            </span>
            <h2 className="mt-3 font-display text-2xl">{a.checkEmailTitle}</h2>
            <p className="mt-2 text-sm text-muted">{fmt(mode === "check-email" ? a.checkEmailSignup : a.checkEmailReset, { email: cleanEmail(email) })}</p>
            <div className="mt-5 space-y-2">
              {mode === "check-email" && (
                <button type="button" className={secondaryButton} onClick={resend} disabled={busy !== null}>
                  {busy === "resend" && <Loader2 size={16} className="animate-spin" aria-hidden />} {a.resend}
                </button>
              )}
              <button type="button" className={secondaryButton} onClick={() => switchMode("login")}>
                <ArrowLeft size={15} aria-hidden /> {a.back}
              </button>
            </div>
            <p className="mt-4 text-xs text-faint">{a.spamHint}</p>
          </div>
        ) : (
          <div className="relative">
            <div className="text-center">
              <Diya size={34} />
              <h2 className="mt-2 font-display text-[1.7rem] leading-tight">{title}</h2>
              <p className="mt-1 text-sm text-muted">{mode === "forgot" ? a.forgotWhy : a.why}</p>
            </div>

            {mode !== "forgot" && (
              <div role="tablist" className="mt-5 grid grid-cols-2 gap-1 rounded-full border border-line bg-surface-2 p-1">
                {(["login", "signup"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    role="tab"
                    aria-selected={mode === m}
                    onClick={() => switchMode(m)}
                    className={`rounded-full py-2 text-sm font-semibold transition ${mode === m ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink"}`}
                  >
                    {m === "login" ? a.tabLogin : a.tabSignup}
                  </button>
                ))}
              </div>
            )}

            <form onSubmit={submit} noValidate className="mt-5 space-y-4">
              {mode !== "forgot" && (
                <>
                  <button type="button" className={secondaryButton} onClick={google} disabled={busy !== null}>
                    {busy === "google" ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <GoogleIcon />}
                    {a.google}
                  </button>
                  <p className="flex items-center gap-3 text-xs text-faint before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
                    {a.orEmail}
                  </p>
                </>
              )}

              {mode === "signup" && (
                <TextField
                  label={
                    <>
                      {a.name} <span className="font-normal text-muted">{a.optional}</span>
                    </>
                  }
                  autoComplete="name"
                  maxLength={80}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              )}

              <TextField
                label={a.email}
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              {mode !== "forgot" && (
                <PasswordField
                  label={a.password}
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={mode === "signup" ? MIN_PASSWORD : undefined}
                  required
                  hint={mode === "signup" ? <PasswordRules password={password} /> : undefined}
                  aside={
                    mode === "login" && (
                      <button type="button" className="text-xs font-semibold text-accent hover:underline" onClick={() => switchMode("forgot")}>
                        {a.forgotLink}
                      </button>
                    )
                  }
                />
              )}

              <button type="submit" className={primaryButton} disabled={busy !== null}>
                {busy === "email" && <Loader2 size={16} className="animate-spin" aria-hidden />}
                {mode === "forgot" ? a.submitForgot : mode === "signup" ? a.submitSignup : a.submitLogin}
              </button>

              {mode === "forgot" && (
                <button type="button" className={secondaryButton} onClick={() => switchMode("login")}>
                  <ArrowLeft size={15} aria-hidden /> {a.back}
                </button>
              )}
            </form>
          </div>
        )}
      </section>

      <p className="mt-5 text-center text-xs leading-relaxed text-muted">{a.privacy}</p>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-4">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  );
}
