"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { promptInstall, useInstall } from "@/lib/install";
import { useI18n } from "@/i18n/client";
import { Modal } from "@/components/ui/Modal";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar";
import { IosSteps } from "./IosSteps";

/** Shared click: the browser's install dialog, or the iPhone steps. */
function useInstallAction() {
  const { canPrompt, ios, installed } = useInstall();
  const { t } = useI18n();
  const [iosOpen, setIosOpen] = useState(false);
  const visible = !installed && (canPrompt || ios);
  const run = async () => {
    if (canPrompt) {
      if (await promptInstall()) toast.success(t.install.done);
    } else if (ios) setIosOpen(true);
  };
  const steps = iosOpen ? (
    <Modal title={t.install.iosTitle} description={t.install.text} onClose={() => setIosOpen(false)} closeLabel={t.common.close}>
      <IosSteps />
    </Modal>
  ) : null;
  return { visible, run, steps, label: t.install.short };
}

/** Small "Install" pill for page headers (only when the device can install). */
export function InstallButton({ className = "" }: { className?: string }) {
  const { visible, run, steps, label } = useInstallAction();
  if (!visible) return null;
  return (
    <>
      <button
        type="button"
        onClick={() => void run()}
        title={label}
        className={`press inline-flex h-8 items-center gap-1.5 rounded-full border border-accent/40 bg-accent-soft px-3 text-xs font-semibold text-accent hover:border-accent ${className}`}
      >
        <Download size={14} aria-hidden />
        <span className="hidden sm:inline">{label}</span>
      </button>
      {steps}
    </>
  );
}

/** "Install app" row in the desktop side bar. */
export function SidebarInstallButton() {
  const { visible, run, steps, label } = useInstallAction();
  if (!visible) return null;
  return (
    <>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton tooltip={label} onClick={() => void run()} className="text-accent hover:text-accent">
            <Download aria-hidden />
            <span>{label}</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
      {steps}
    </>
  );
}
