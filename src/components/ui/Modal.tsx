"use client";

import type { ReactNode } from "react";
import { XIcon } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "./dialog";
import { cn } from "@/lib/utils";

interface Props {
  title: string;
  /** Optional one-line subtitle under the title. */
  description?: ReactNode;
  onClose: () => void;
  closeLabel: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}

/**
 * The app's one popup (same pattern as RepUp): a bottom sheet on phones, a centred dialog on bigger
 * screens, with a title bar and a close (X) button. Built on shadcn/ui Dialog (Radix): Escape,
 * outside click, focus trap and scroll lock are handled. Rendering it = open.
 */
export function Modal({ title, description, onClose, closeLabel, children, footer, className }: Props) {
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        showCloseButton={false}
        // Focus the popup itself, not the close button (no stray focus ring on open; Tab still works).
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          (e.currentTarget as HTMLElement | null)?.focus();
        }}
        className={cn(
          "flex max-h-[88dvh] flex-col gap-0 overflow-hidden p-0 sm:max-w-lg",
          // phones: full-width sheet pinned to the bottom
          "max-sm:top-auto max-sm:bottom-0 max-sm:left-0 max-sm:max-h-[92dvh] max-sm:w-full max-sm:max-w-none max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-b-none max-sm:data-[state=open]:slide-in-from-bottom-10 max-sm:data-[state=open]:zoom-in-100",
          className,
        )}
      >
        <div className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-line sm:hidden" aria-hidden />
        <div className="flex shrink-0 items-start gap-3 border-b border-line px-5 py-4">
          <div className="min-w-0 flex-1">
            <DialogTitle>{title}</DialogTitle>
            {description ? (
              <DialogDescription className="mt-1">{description}</DialogDescription>
            ) : (
              <DialogDescription className="sr-only">{title}</DialogDescription>
            )}
          </div>
          <DialogPrimitive.Close
            aria-label={closeLabel}
            className="-mt-1 -mr-1.5 grid size-9 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-surface-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-accent/50 focus-visible:outline-none"
          >
            <XIcon className="size-[18px]" aria-hidden />
          </DialogPrimitive.Close>
        </div>
        <div className="scroll-area flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto overscroll-contain px-5 py-5">{children}</div>
        {footer && <div className="pb-safe shrink-0 border-t border-line bg-surface-2/50 px-5 py-3">{footer}</div>}
      </DialogContent>
    </Dialog>
  );
}
