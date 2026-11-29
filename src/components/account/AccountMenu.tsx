"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Bookmark, ChevronsUpDown, Loader2, LogOut, ShieldCheck, UserPen } from "lucide-react";
import { signOut, useAccount, type Account } from "@/lib/account";
import { flash } from "@/lib/flash";
import { useI18n } from "@/i18n/client";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar";
import { Avatar } from "./Avatar";
import { ProfileModal } from "./ProfileModal";
import { ThemeRadioItems } from "@/components/layout/ThemeMenu";

const displayName = (a: Account) => a.name || a.email.split("@")[0];

function Who({ account, size = 34 }: { account: Account; size?: number }) {
  return (
    <>
      <Avatar url={account.avatarUrl} label={account.name || account.email} size={size} />
      <span className="grid min-w-0 flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
        <span className="truncate text-sm font-semibold text-ink">{displayName(account)}</span>
        <span className="truncate text-xs font-normal text-muted">{account.email}</span>
      </span>
    </>
  );
}

/**
 * The account menu (shadcn DropdownMenu, same as RepUp): who you are, Admin dashboard for admins,
 * Edit profile, Saved shloks, Log out. Wraps any trigger: the side bar footer or the phone header.
 */
export function AccountMenu({ children, side = "bottom", align = "end" }: { children: ReactNode; side?: "top" | "right" | "bottom" | "left"; align?: "start" | "center" | "end" }) {
  const account = useAccount();
  const { t, href } = useI18n();
  const router = useRouter();
  const [profileOpen, setProfileOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  if (account.status !== "signedIn") return null;
  const me = account.account;

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
        <DropdownMenuContent className="w-64" side={side} align={align} sideOffset={8}>
          <DropdownMenuLabel className="flex items-center gap-2.5 px-2 py-2">
            <Who account={me} />
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          {me.isAdmin && (
            <>
              <DropdownMenuItem onSelect={() => router.push(href("/admin"))}>
                <ShieldCheck /> {t.account.adminDashboard}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
            </>
          )}
          <DropdownMenuGroup>
            <DropdownMenuItem onSelect={() => setProfileOpen(true)}>
              <UserPen /> {t.account.editProfile}
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => router.push(href("/saved"))}>
              <Bookmark /> {t.account.savedShloks}
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <ThemeRadioItems />
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            disabled={leaving}
            onSelect={() => {
              setLeaving(true);
              flash("success", t.auth.logoutDone);
              void signOut(href("/login"));
            }}
          >
            {leaving ? <Loader2 className="animate-spin" /> : <LogOut />} {t.account.logout}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {profileOpen && <ProfileModal onClose={() => setProfileOpen(false)} />}
    </>
  );
}

/** Bottom of the side bar: photo + name + email; click for the account menu. */
export function NavUser() {
  const account = useAccount();
  const { t } = useI18n();
  if (account.status === "loading") return <div className="h-14 animate-pulse rounded-xl bg-surface-2/60" aria-hidden />;
  if (account.status !== "signedIn") return null;
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <AccountMenu side="right" align="end">
          <SidebarMenuButton size="lg" aria-label={t.account.menu} className="gap-2.5 text-ink">
            <Who account={account.account} size={32} />
            <ChevronsUpDown className="ml-auto size-4 text-muted group-data-[collapsible=icon]:hidden" aria-hidden />
          </SidebarMenuButton>
        </AccountMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}

/** Small avatar in the page header on phones: opens the same account menu. */
export function AccountButton() {
  const account = useAccount();
  const { t } = useI18n();
  if (account.status !== "signedIn") return null;
  const me = account.account;
  return (
    <AccountMenu side="bottom" align="end">
      <button type="button" aria-label={t.account.menu} className="rounded-full ring-accent/40 hover:ring-2 focus-visible:ring-2 focus-visible:outline-none md:hidden">
        <Avatar url={me.avatarUrl} label={me.name || me.email} size={30} />
      </button>
    </AccountMenu>
  );
}
