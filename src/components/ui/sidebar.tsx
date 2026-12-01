"use client";

import * as React from "react";
import { Slot } from "radix-ui";
import { PanelLeftIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./tooltip";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "./sheet";

/**
 * shadcn/ui Sidebar for Gita Scroll: a desktop/tablet side bar (md and up) that collapses to icons
 * (button, rail or Ctrl/⌘+B) with tooltips; the collapsed choice is remembered on this device.
 * On phones a sidebar can become a sheet that slides in from the left (`mobile="sheet"`, used by
 * the admin panel); the app itself uses the bottom tab bar there instead.
 */

const SIDEBAR_WIDTH = "15rem";
const SIDEBAR_WIDTH_ICON = "3.5rem";
const SIDEBAR_KEYBOARD_SHORTCUT = "b";
const STORAGE_KEY = "gita-scroll:sidebar";

// ---- remembered open / collapsed state (localStorage, read without a hydration mismatch) ----
const listeners = new Set<() => void>();
function readOpen(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== "collapsed";
  } catch {
    return true;
  }
}
function writeOpen(open: boolean) {
  try {
    localStorage.setItem(STORAGE_KEY, open ? "open" : "collapsed");
  } catch {
    // storage blocked: the choice lasts for this visit only
  }
  listeners.forEach((l) => l());
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// ---- phone or not (same breakpoint as Tailwind's md) ----
const MOBILE_QUERY = "(max-width: 767px)";
function subscribeMobile(listener: () => void) {
  const mql = window.matchMedia(MOBILE_QUERY);
  mql.addEventListener("change", listener);
  return () => mql.removeEventListener("change", listener);
}
const readMobile = () => window.matchMedia(MOBILE_QUERY).matches;

type SidebarContextProps = {
  state: "expanded" | "collapsed";
  open: boolean;
  setOpen: (open: boolean) => void;
  isMobile: boolean;
  openMobile: boolean;
  setOpenMobile: (open: boolean) => void;
  toggleSidebar: () => void;
};

const SidebarContext = React.createContext<SidebarContextProps | null>(null);

function useSidebar() {
  const context = React.useContext(SidebarContext);
  if (!context) throw new Error("useSidebar must be used within a SidebarProvider.");
  return context;
}

function SidebarProvider({ className, style, children, ...props }: React.ComponentProps<"div">) {
  const open = React.useSyncExternalStore(subscribe, readOpen, () => true);
  const isMobile = React.useSyncExternalStore(subscribeMobile, readMobile, () => false);
  const [openMobile, setOpenMobile] = React.useState(false);
  const setOpen = React.useCallback((value: boolean) => writeOpen(value), []);
  const toggleSidebar = React.useCallback(() => (isMobile ? setOpenMobile((o) => !o) : writeOpen(!readOpen())), [isMobile]);

  React.useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === SIDEBAR_KEYBOARD_SHORTCUT && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        toggleSidebar();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggleSidebar]);

  const state = open ? "expanded" : "collapsed";
  const value = React.useMemo<SidebarContextProps>(
    () => ({ state, open, setOpen, isMobile, openMobile, setOpenMobile, toggleSidebar }),
    [state, open, setOpen, isMobile, openMobile, toggleSidebar],
  );

  return (
    <SidebarContext.Provider value={value}>
      <TooltipProvider delayDuration={0}>
        <div
          data-slot="sidebar-wrapper"
          style={{ "--sidebar-width": SIDEBAR_WIDTH, "--sidebar-width-icon": SIDEBAR_WIDTH_ICON, ...style } as React.CSSProperties}
          className={cn("group/sidebar-wrapper flex h-full w-full", className)}
          {...props}
        >
          {children}
        </div>
      </TooltipProvider>
    </SidebarContext.Provider>
  );
}

function Sidebar({
  className,
  children,
  mobile = "hidden",
  title = "Menu",
  ...props
}: React.ComponentProps<"div"> & { mobile?: "hidden" | "sheet"; title?: string }) {
  const { state, isMobile, openMobile, setOpenMobile } = useSidebar();
  if (isMobile && mobile === "sheet") {
    return (
      <Sheet open={openMobile} onOpenChange={setOpenMobile}>
        <SheetContent side="left" className="w-72 max-w-[85vw] p-0" closeLabel="Close menu">
          <SheetHeader className="sr-only">
            <SheetTitle>{title}</SheetTitle>
            <SheetDescription>{title}</SheetDescription>
          </SheetHeader>
          <div data-sidebar="sidebar" data-mobile="true" className="flex h-full w-full flex-col bg-bg">
            {children}
          </div>
        </SheetContent>
      </Sheet>
    );
  }
  return (
    <div className="group peer hidden text-ink md:block" data-state={state} data-collapsible={state === "collapsed" ? "icon" : ""} data-slot="sidebar">
      {/* Keeps the page content clear of the fixed side bar */}
      <div
        data-slot="sidebar-gap"
        className="relative w-(--sidebar-width) bg-transparent transition-[width] duration-200 ease-linear group-data-[collapsible=icon]:w-(--sidebar-width-icon)"
      />
      <div
        data-slot="sidebar-container"
        className={cn(
          "fixed inset-y-0 left-0 z-20 hidden h-svh w-(--sidebar-width) border-r border-line transition-[width] duration-200 ease-linear group-data-[collapsible=icon]:w-(--sidebar-width-icon) md:flex",
          className,
        )}
        {...props}
      >
        <div data-sidebar="sidebar" data-slot="sidebar-inner" className="flex size-full flex-col bg-bg">
          {children}
        </div>
      </div>
    </div>
  );
}

function SidebarTrigger({
  className,
  onClick,
  label = "Toggle sidebar",
  icon,
  ...props
}: React.ComponentProps<"button"> & { label?: string; icon?: React.ReactNode }) {
  const { toggleSidebar } = useSidebar();
  return (
    <button
      type="button"
      data-sidebar="trigger"
      data-slot="sidebar-trigger"
      title={`${label} (Ctrl/⌘ B)`}
      className={cn(
        "grid size-8 shrink-0 place-items-center rounded-lg text-muted transition-colors hover:bg-surface-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-accent/50 focus-visible:outline-none",
        className,
      )}
      onClick={(event) => {
        onClick?.(event);
        toggleSidebar();
      }}
      {...props}
    >
      {icon ?? <PanelLeftIcon className="size-4" aria-hidden />}
      <span className="sr-only">{label}</span>
    </button>
  );
}

function SidebarRail({ className, label = "Toggle sidebar", ...props }: React.ComponentProps<"button"> & { label?: string }) {
  const { toggleSidebar } = useSidebar();
  return (
    <button
      type="button"
      data-sidebar="rail"
      data-slot="sidebar-rail"
      aria-label={label}
      tabIndex={-1}
      onClick={toggleSidebar}
      title={label}
      className={cn(
        "absolute inset-y-0 -right-2 z-20 hidden w-4 cursor-w-resize transition-all ease-linear after:absolute after:inset-y-0 after:left-1/2 after:w-[2px] hover:after:bg-line group-data-[collapsible=icon]:cursor-e-resize md:flex",
        className,
      )}
      {...props}
    />
  );
}

/** The page next to the side bar. */
function SidebarInset({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sidebar-inset" className={cn("relative flex min-w-0 flex-1 flex-col", className)} {...props} />;
}

function SidebarHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sidebar-header" data-sidebar="header" className={cn("flex flex-col gap-2 p-3", className)} {...props} />;
}

function SidebarFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sidebar-footer" data-sidebar="footer" className={cn("flex flex-col gap-2 p-3", className)} {...props} />;
}

function SidebarSeparator({ className, ...props }: React.ComponentProps<"div">) {
  return <div role="separator" data-slot="sidebar-separator" className={cn("mx-3 h-px bg-line", className)} {...props} />;
}

function SidebarContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-content"
      data-sidebar="content"
      className={cn("flex min-h-0 flex-1 flex-col overflow-auto group-data-[collapsible=icon]:overflow-hidden", className)}
      {...props}
    />
  );
}

function SidebarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sidebar-group" data-sidebar="group" className={cn("relative flex w-full min-w-0 flex-col px-3 py-2", className)} {...props} />;
}

function SidebarGroupLabel({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-group-label"
      data-sidebar="group-label"
      className={cn(
        "flex h-8 shrink-0 items-center px-2.5 text-[11px] font-semibold tracking-wider text-faint uppercase transition-[margin,opacity] duration-200 ease-linear group-data-[collapsible=icon]:-mt-8 group-data-[collapsible=icon]:opacity-0",
        className,
      )}
      {...props}
    />
  );
}

function SidebarMenu({ className, ...props }: React.ComponentProps<"ul">) {
  return <ul data-slot="sidebar-menu" data-sidebar="menu" className={cn("flex w-full min-w-0 flex-col gap-1", className)} {...props} />;
}

function SidebarMenuItem({ className, ...props }: React.ComponentProps<"li">) {
  return <li data-slot="sidebar-menu-item" data-sidebar="menu-item" className={cn("group/menu-item relative", className)} {...props} />;
}

const MENU_BUTTON =
  "peer/menu-button flex w-full items-center gap-3 overflow-hidden rounded-xl px-2.5 text-left font-semibold text-muted outline-hidden transition-[width,height,padding,background-color,color] hover:bg-surface-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-accent/50 disabled:pointer-events-none disabled:opacity-50 data-[active=true]:bg-accent-soft data-[active=true]:text-accent data-[state=open]:bg-surface-2 data-[state=open]:text-ink group-data-[collapsible=icon]:size-9! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0! [&_svg]:shrink-0 [&>span:last-child]:truncate group-data-[collapsible=icon]:[&>span:last-child]:hidden";
const MENU_SIZES = {
  default: "h-10 text-[15px] [&_svg:not([class*='size-'])]:size-5",
  lg: "h-14 text-sm group-data-[collapsible=icon]:p-0!",
} as const;

function SidebarMenuButton({
  asChild = false,
  isActive = false,
  size = "default",
  tooltip,
  className,
  ...props
}: React.ComponentProps<"button"> & { asChild?: boolean; isActive?: boolean; size?: keyof typeof MENU_SIZES; tooltip?: string }) {
  const Comp = asChild ? Slot.Root : "button";
  const { state, isMobile } = useSidebar();
  const button = (
    <Comp
      data-slot="sidebar-menu-button"
      data-sidebar="menu-button"
      data-size={size}
      data-active={isActive}
      className={cn(MENU_BUTTON, MENU_SIZES[size], className)}
      {...props}
    />
  );
  if (!tooltip) return button;
  return (
    <Tooltip>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent side="right" align="center" hidden={state !== "collapsed" || isMobile}>
        {tooltip}
      </TooltipContent>
    </Tooltip>
  );
}

export {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
};
