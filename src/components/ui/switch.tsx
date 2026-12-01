"use client";

import * as React from "react";
import { Switch as SwitchPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

/**
 * shadcn/ui Switch (Radix): a real, visible button with role="switch". (A visually-hidden checkbox
 * made browsers scroll the whole page to "reveal" it when it got focus.)
 */
function Switch({ className, ...props }: React.ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        "group peer inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border border-line bg-surface-2 p-[3px] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-accent/50 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:border-accent data-[state=checked]:bg-accent",
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        // Stretches wider while pressed (squash & stretch), then springs into place.
        className="pointer-events-none block h-5 w-5 rounded-full bg-surface shadow transition-[transform,width] duration-300 ease-(--ease-spring) group-active:w-6 data-[state=checked]:translate-x-5 data-[state=checked]:group-active:translate-x-4 data-[state=unchecked]:translate-x-0"
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch };
