"use client";

import { useState, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export interface ConfirmOptions {
  title: string;
  description: ReactNode;
  confirmLabel: string;
  danger?: boolean;
  /** Ask for text first (e.g. a new name, or the email to confirm a delete). */
  input?: { label: string; initial?: string; placeholder?: string; mustEqual?: string };
  run: (text: string) => Promise<boolean>;
}

/** Confirmation popup for admin actions (shadcn Dialog) — replaces the browser's confirm()/prompt(). */
export function ConfirmDialog({ options, onClose }: { options: ConfirmOptions; onClose: () => void }) {
  const [text, setText] = useState(options.input?.initial ?? "");
  const [busy, setBusy] = useState(false);
  const blocked = options.input?.mustEqual !== undefined && text.trim().toLowerCase() !== options.input.mustEqual.toLowerCase();

  async function confirm() {
    if (busy || blocked) return;
    setBusy(true);
    const done = await options.run(text);
    setBusy(false);
    if (done) onClose();
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !busy && onClose()}>
      <DialogContent closeLabel="Close">
        <DialogHeader className="pr-8">
          <DialogTitle>{options.title}</DialogTitle>
          <DialogDescription>{options.description}</DialogDescription>
        </DialogHeader>
        {options.input && (
          <label className="block">
            <span className="text-sm font-semibold">{options.input.label}</span>
            <input
              autoFocus
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && void confirm()}
              placeholder={options.input.placeholder}
              maxLength={120}
              className="mt-1.5 h-11 w-full rounded-xl border border-line bg-surface px-3.5 text-[15px] focus:border-accent/60 focus:outline-none"
            />
          </label>
        )}
        <DialogFooter>
          <button type="button" onClick={onClose} disabled={busy} className="h-10 rounded-full border border-line px-5 text-sm font-semibold hover:bg-surface-2">
            Cancel
          </button>
          <button
            type="button"
            onClick={() => void confirm()}
            disabled={busy || blocked}
            className={`flex h-10 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold disabled:opacity-40 ${
              options.danger ? "bg-accent text-on-accent" : "bg-ink text-bg"
            }`}
          >
            {busy && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {options.confirmLabel}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
