"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { setThemePref, useThemePref, type ThemePref } from "@/lib/theme";
import { useI18n } from "@/i18n/client";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar";

const THEMES = [
  { value: "light", key: "themeLight", icon: Sun },
  { value: "dark", key: "themeDark", icon: Moon },
  { value: "system", key: "themeSystem", icon: Monitor },
] as const;

/** Light ("Kaagaz") / Dark ("Raat") / follow the phone — as radio items inside any dropdown menu. */
export function ThemeRadioItems() {
  const { t } = useI18n();
  const pref = useThemePref();
  return (
    <>
      <DropdownMenuLabel>{t.me.theme}</DropdownMenuLabel>
      <DropdownMenuRadioGroup value={pref} onValueChange={(v) => setThemePref(v as ThemePref)}>
        {THEMES.map(({ value, key, icon: Icon }) => (
          <DropdownMenuRadioItem key={value} value={value}>
            <Icon /> {t.me[key]}
          </DropdownMenuRadioItem>
        ))}
      </DropdownMenuRadioGroup>
    </>
  );
}

/** Sun in light mode, moon in dark mode (switches by CSS, so there is no flash before hydration). */
function ThemeIcon() {
  return (
    <>
      <Sun className="dark:hidden" aria-hidden />
      <Moon className="hidden dark:block" aria-hidden />
    </>
  );
}

/** Side bar: "Theme" button that opens the light / dark / system menu (shadcn mode toggle). */
export function SidebarThemeButton() {
  const { t } = useI18n();
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton tooltip={t.me.theme}>
              <ThemeIcon />
              <span>{t.me.theme}</span>
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="right" align="end" className="w-48">
            <ThemeRadioItems />
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}

/** Small round icon button (headers, the login page). */
export function ThemeIconButton({ className = "" }: { className?: string }) {
  const { t } = useI18n();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={t.me.theme}
          className={`grid size-9 place-items-center rounded-full text-ink transition-colors hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-accent/50 focus-visible:outline-none [&_svg]:size-[18px] ${className}`}
        >
          <ThemeIcon />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <ThemeRadioItems />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
