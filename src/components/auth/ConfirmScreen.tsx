"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Loader2, MailCheck } from "lucide-react";
import { useI18n } from "@/i18n/client";
import { Frame } from "@/components/ui/Brand";
import { primaryButton } from "./Fields";

/**
 * "Continue" step for email links. A plain form POST (works without JavaScript too); the server
 * checks it came from this page, then verifies the token and signs the person in.
 */
export function ConfirmScreen() {
  const { t } = useI18n();
  const c = t.confirm;
  const params = useSearchParams();
  const [busy, setBusy] = useState(false);
  const tokenHash = params.get("token_hash") ?? "";
  const type = params.get("type") ?? "";
  const next = params.get("next") ?? "/";
  const ok = tokenHash.length > 0 && type.length > 0;
  const [title, text] =
    type === "recovery" ? [c.titleRecovery, c.textRecovery] : type === "magiclink" ? [c.titleLogin, c.textLogin] : [c.titleEmail, c.textEmail];

  return (
    <div className="px-5 pt-6 pb-12">
      <section className="relative rounded-sm bg-surface px-6 pt-8 pb-7 text-center shadow-[0_1px_0_var(--line)]">
        <Frame inset={6} />
        <div className="relative">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-accent-soft text-accent">
            <MailCheck size={22} aria-hidden />
          </span>
          <h2 className="mt-4 font-display text-[1.7rem] leading-tight">{ok ? title : c.titleEmail}</h2>
          <p className="mt-2 text-sm text-muted">{ok ? text : c.invalid}</p>
          {ok && (
            <form method="post" action="/api/auth/callback" onSubmit={() => setBusy(true)} className="mt-6">
              <input type="hidden" name="token_hash" value={tokenHash} />
              <input type="hidden" name="type" value={type} />
              <input type="hidden" name="next" value={next} />
              <button type="submit" className={primaryButton} disabled={busy}>
                {busy && <Loader2 size={16} className="animate-spin" aria-hidden />}
                {c.button}
              </button>
              <p className="mt-3 text-xs text-faint">{c.safety}</p>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
