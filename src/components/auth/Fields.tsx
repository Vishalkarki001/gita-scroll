"use client";

import { useId, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { Circle, CircleCheck, Eye, EyeOff } from "lucide-react";
import { PASSWORD_RULES, passwordRules } from "@/lib/auth-validation";
import { useI18n } from "@/i18n/client";

const input =
  "h-11 w-full rounded-lg border border-line bg-surface px-3.5 text-[1rem] placeholder:text-faint focus:border-accent/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/30 disabled:opacity-60";

interface FieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "className"> {
  label: ReactNode;
  hint?: ReactNode;
  /** Shown to the right of the label (e.g. "Forgot password?") */
  aside?: ReactNode;
}

export function TextField({ label, hint, aside, ...rest }: FieldProps) {
  const id = useId();
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold">
          {label}
        </label>
        {aside}
      </div>
      <input id={id} className={input} {...rest} />
      {hint && <div className="mt-1 text-xs text-muted">{hint}</div>}
    </div>
  );
}

export function PasswordField({ label, hint, aside, ...rest }: FieldProps) {
  const id = useId();
  const { t } = useI18n();
  const [show, setShow] = useState(false);
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold">
          {label}
        </label>
        {aside}
      </div>
      <div className="relative">
        <input id={id} type={show ? "text" : "password"} className={`${input} pr-11`} {...rest} />
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          aria-label={show ? t.auth.hidePassword : t.auth.showPassword}
          className="absolute top-1/2 right-1.5 -translate-y-1/2 rounded-full p-2 text-muted hover:text-ink"
        >
          {show ? <EyeOff size={17} aria-hidden /> : <Eye size={17} aria-hidden />}
        </button>
      </div>
      {hint && <div className="mt-1 text-xs text-muted">{hint}</div>}
    </div>
  );
}

export function FormError({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="rounded-lg border border-accent/40 bg-accent-soft px-3.5 py-2.5 text-sm">
      {children}
    </p>
  );
}

export const primaryButton =
  "press flex h-11 w-full items-center justify-center gap-2 rounded-full bg-accent text-sm font-semibold text-on-accent transition disabled:opacity-50";
export const secondaryButton =
  "press flex h-11 w-full items-center justify-center gap-2 rounded-full border border-line bg-surface text-sm font-semibold transition hover:border-accent/50 disabled:opacity-50";

/** Live checklist under a new-password field: each rule turns green once it's met. */
export function PasswordRules({ password }: { password: string }) {
  const { t } = useI18n();
  const ok = passwordRules(password);
  const labels = { length: t.auth.ruleLength, letter: t.auth.ruleLetter, number: t.auth.ruleNumber, symbol: t.auth.ruleSymbol };
  return (
    <div className="mt-2" aria-live="polite">
      <p className="text-xs text-muted">{t.auth.ruleTitle}</p>
      <ul className="mt-1 grid gap-x-4 gap-y-1 sm:grid-cols-2">
        {PASSWORD_RULES.map((r) => (
          <li key={r} className={`flex items-center gap-1.5 text-xs ${ok[r] ? "text-teal" : "text-faint"}`}>
            {ok[r] ? <CircleCheck size={13} aria-hidden /> : <Circle size={13} aria-hidden />}
            <span>
              {labels[r]}
              <span className="sr-only">{ok[r] ? " ✓" : ""}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
