"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search } from "lucide-react";
import { splitLangPath } from "@/i18n/config";
import { useI18n } from "@/i18n/client";
import { isPublicPath } from "@/lib/auth-routes";
import { useRoutePath } from "@/lib/route-path";
import { Diya, Wordmark } from "@/components/ui/Brand";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { NavUser } from "@/components/account/AccountMenu";
import { SidebarThemeButton } from "./ThemeMenu";
import { SidebarInstallButton } from "@/components/pwa/InstallButton";
import { TABS } from "./nav-tabs";

/**
 * Navigation for tablets and desktops (shadcn Sidebar; phones use the bottom bar): the five
 * sections, search, and the account menu at the bottom. Collapses to icons (button, rail, Ctrl/⌘ B).
 */
export function SideNav() {
  const { t, href } = useI18n();
  const { path } = splitLangPath(usePathname());
  const route = useRoutePath();
  if (isPublicPath(route) || route.startsWith("/admin")) return null; // login / offline: nothing behind it is open; admin has its own side bar

  return (
    <Sidebar aria-label={t.nav.label}>
      <SidebarHeader className="pt-5">
        <div className="flex items-center gap-2 px-1 group-data-[collapsible=icon]:flex-col group-data-[collapsible=icon]:px-0">
          <Link href={href("/")} className="flex min-w-0 flex-1 items-center gap-2 px-1.5 group-data-[collapsible=icon]:flex-none group-data-[collapsible=icon]:px-0">
            <Diya size={26} />
            <Wordmark className="truncate text-[1.4rem] group-data-[collapsible=icon]:hidden" />
          </Link>
          <SidebarTrigger label={t.nav.collapse} />
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup className="pt-4">
          <SidebarMenu>
            {TABS.map(({ href: tabHref, key, icon: Icon, match }) => {
              const active = match(path);
              return (
                <SidebarMenuItem key={tabHref}>
                  <SidebarMenuButton asChild isActive={active} tooltip={t.nav[key]}>
                    <Link href={href(tabHref)} aria-current={active ? "page" : undefined}>
                      <Icon strokeWidth={active ? 2.1 : 1.7} aria-hidden />
                      <span>{t.nav[key]}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarGroup>

        <SidebarSeparator className="my-2" />

        <SidebarGroup>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={path.startsWith("/search")} tooltip={t.common.search}>
                <Link href={href("/search")}>
                  <Search aria-hidden />
                  <span>{t.common.search}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-line">
        <SidebarInstallButton />
        <SidebarThemeButton />
        <NavUser />
      </SidebarFooter>
      <SidebarRail label={t.nav.collapse} />
    </Sidebar>
  );
}
