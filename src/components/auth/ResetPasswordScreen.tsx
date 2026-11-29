"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { setNewPassword } from "@/lib/account";
import { checkNewPassword } from "@/lib/auth-validation";
import { useI18n } from "@/i18n/client";
import { Frame } from "@/components/ui/Brand";
import { formErrorText } from "./errors";
import { PasswordField, PasswordRules, primaryButton } from "./Fields";

/** After the reset email: the link has signed the person in; here they choose a new password. */
export function ResetPasswordScreen() {
  const { t, href } = useI18n();
  const a = t.auth;
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    const bad = checkNewPassword(password, confirm);
    if (bad) return void toast.error(formErrorText(bad, a, t.account, password));
    setBusy(true);
    const result = await setNewPassword(password);
    setBusy(false);
    if (result === "noSession") return void toast.error(a.resetNoSession);
    if (result) return void toast.error(t.account.errSave);
    toast.success(a.resetDone);
    setDone(true);
    setPassword("");
    setConfirm("");
  }

  return (
    <div className="px-5 pt-6 pb-12">
      <section className="relative rounded-sm bg-surface px-6 pt-8 pb-6 shadow-[0_1px_0_var(--line)]">
        <Frame inset={6} />
        <div className="relative">
          {done ? (
            <div className="text-center">
              <span className="mx-auto grid size-12 place-items-center rounded-full bg-accent-soft text-accent">
                <Check size={22} aria-hidden />
              </span>
              <p className="mt-3 font-display text-2xl">{a.resetDone}</p>
              <Link href={href("/me")} className={`${primaryButton} mt-5`}>
                {t.me.title}
              </Link>
            </div>
          ) : (
            <>
              <h2 className="text-center font-display text-[1.7rem] leading-tight">{a.resetTitle}</h2>
              <p className="mt-1 text-center text-sm text-muted">{a.resetWhy}</p>
              <form onSubmit={submit} noValidate className="mt-5 space-y-4">
                <PasswordField
                  label={a.newPassword}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  hint={<PasswordRules password={password} />}
                  required
                />
                <PasswordField label={a.confirmPassword} autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
                <button type="submit" className={primaryButton} disabled={busy}>
                  {busy && <Loader2 size={16} className="animate-spin" aria-hidden />}
                  {a.resetSubmit}
                </button>
              </form>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
