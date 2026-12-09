"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import useSWR from "swr";
import { AnimatePresence, motion } from "motion/react";
import {
  ChevronsUpDown,
  FolderGit2,
  History,
  House,
  LogOut,
  PanelLeft,
  Plus,
  Settings,
  type LucideIcon,
} from "lucide-react";
import { Logo, LogoMark } from "@/components/logo";
import { ModeToggle } from "@/components/mode-toggle";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { api } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { average, reposTitle } from "@/lib/labels";
import { useMe } from "@/lib/me";
import { cn } from "@/lib/utils";

type NavItem = { href: string; label: string; icon: LucideIcon };

const NAV: NavItem[] = [
  { href: "/dashboard", label: "Home", icon: House },
  { href: "/history", label: "History", icon: History },
  { href: "/sources", label: "Sources", icon: FolderGit2 },
  { href: "/settings", label: "Settings", icon: Settings },
];

const CRUMB: Record<string, string> = {
  "/dashboard": "Home",
  "/history": "History",
  "/sources": "Sources",
  "/settings": "Settings",
  "/interviews/new": "New interview",
};

const spring = { type: "spring", stiffness: 500, damping: 40 } as const;
const ease = [0.16, 1, 0.3, 1] as const;

function isActive(pathname: string, href: string) {
  if (href === "/history") return pathname === "/history" || /^\/interviews\/(?!new)/.test(pathname);
  return pathname === href || pathname.startsWith(`${href}/`);
}

/* Collapsed state survives reloads; ⌘B / Ctrl+B toggles it. */
function useCollapsed() {
  const [collapsed, setCollapsed] = useState(false);
  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem("ct.sidebar") === "1");
    } catch {}
  }, []);
  const toggle = useCallback(() => {
    setCollapsed((c) => {
      try {
        localStorage.setItem("ct.sidebar", c ? "0" : "1");
      } catch {}
      return !c;
    });
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        toggle();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggle]);
  return [collapsed, toggle] as const;
}

function GroupLabel({ children }: { children: ReactNode }) {
  return (
    <p className="px-2.5 pb-1.5 text-micro tracking-[0.08em] text-muted-foreground/80 uppercase">
      {children}
    </p>
  );
}

function NavLink({ item, active, collapsed }: { item: NavItem; active: boolean; collapsed: boolean }) {
  const Icon = item.icon;
  return (
    <li className="relative">
      {active && (
        <>
          <motion.span layoutId="nav-active" className="absolute inset-0 rounded-lg bg-foreground/[0.055]" transition={spring} />
          {!collapsed && (
            <motion.span layoutId="nav-marker" className="absolute top-1.5 bottom-1.5 -left-2.5 w-[3px] rounded-r-full bg-live" transition={spring} />
          )}
        </>
      )}
      <Link
        href={item.href}
        title={collapsed ? item.label : undefined}
        aria-current={active ? "page" : undefined}
        className={cn(
          "relative flex h-8 items-center gap-2.5 rounded-lg px-2.5 text-label transition-colors",
          collapsed && "justify-center px-0",
          active ? "text-foreground" : "text-muted-foreground hover:bg-foreground/[0.035] hover:text-foreground",
        )}
      >
        <Icon className="size-3.5 shrink-0" />
        {!collapsed && item.label}
      </Link>
    </li>
  );
}

/* Last few interviews, like a chat list: jump straight back to a report. */
function Recent({ pathname }: { pathname: string }) {
  const { candidate } = useMe();
  const { data } = useSWR(candidate ? "interviews" : null, api.listInterviews);
  if (!data?.length) return null;

  return (
    <div className="mt-6 min-h-0">
      <GroupLabel>Recent</GroupLabel>
      <ul className="grid grid-cols-[minmax(0,1fr)] gap-px">
        {data.slice(0, 6).map((i) => {
          const href = i.status === "ready" || i.status === "live" ? `/interviews/${i.id}/call` : `/interviews/${i.id}`;
          const score = i.scores ? average(i.scores.map((s) => s.score)) : null;
          const active = pathname === `/interviews/${i.id}`;
          return (
            <li key={i.id}>
              <Link
                href={href}
                className={cn(
                  "flex h-7 items-center gap-2 rounded-md px-2.5 text-caption transition-colors",
                  active ? "bg-foreground/[0.05] text-foreground" : "text-foreground/70 hover:bg-foreground/[0.035] hover:text-foreground",
                )}
              >
                <span className="min-w-0 flex-1 truncate">{reposTitle(i.repos)}</span>
                {score !== null ? (
                  <span className="text-muted-foreground tabular-nums">{score.toFixed(1)}</span>
                ) : i.status === "preparing" || i.status === "finishing" || i.status === "live" ? (
                  <span className="size-1.5 rounded-full bg-live" title="In progress" />
                ) : (
                  <span className="text-muted-foreground/60">–</span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* Source status, so "is my GitHub connected?" never needs a page visit. */
function SourceStatus() {
  const { candidate, isLoading } = useMe();
  if (isLoading) return null;
  const rows = [
    { label: "GitHub", on: !!candidate?.github, meta: candidate?.github ? `@${candidate.github.login}` : "Not connected" },
    { label: "LinkedIn", on: !!candidate?.linkedin, meta: candidate?.linkedin ? "Added" : "Optional" },
  ];
  return (
    <Link
      href="/sources"
      className="mb-2 block rounded-xl border border-border bg-card/60 p-2.5 transition-colors hover:bg-card"
    >
      <p className="text-micro tracking-[0.08em] text-muted-foreground uppercase">Sources</p>
      <ul className="mt-1.5 grid gap-1">
        {rows.map((r) => (
          <li key={r.label} className="flex items-center gap-2 text-caption">
            <span className={cn("size-1.5 rounded-full", r.on ? "bg-live" : "border border-foreground/30")} />
            <span className="text-foreground/85">{r.label}</span>
            <span className="ml-auto truncate text-muted-foreground">{r.meta}</span>
          </li>
        ))}
      </ul>
    </Link>
  );
}

function UserMenu({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const { user, candidate, mutate } = useMe();
  const name = user?.name || candidate?.github?.name || candidate?.github?.login || "";
  const image = user?.image ?? candidate?.github?.avatarUrl;
  const handle = user?.username ? `@${user.username}` : (user?.email ?? "");

  const signOut = async () => {
    await authClient.signOut();
    await mutate(undefined, { revalidate: false });
    router.replace("/auth");
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          "flex items-center gap-2.5 rounded-xl text-left transition-colors outline-none hover:bg-foreground/[0.04] focus-visible:ring-4 focus-visible:ring-foreground/10",
          compact ? "p-1" : "w-full p-1.5",
        )}
      >
        <Avatar className="size-7">
          {image && <AvatarImage src={image} alt="" />}
          <AvatarFallback className="bg-foreground text-caption text-background">
            {(name || "?").slice(0, 1).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        {!compact && (
          <>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-body-sm leading-tight font-medium">{name || "…"}</span>
              <span className="block truncate text-micro text-muted-foreground">{handle}</span>
            </span>
            <ChevronsUpDown className="size-3.5 text-muted-foreground" />
          </>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align={compact ? "end" : "start"} side={compact ? "bottom" : "top"} className="w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="truncate text-caption">{user?.email ?? "Signed in"}</DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem render={<Link href="/settings" />}>
          <Settings /> Settings
        </DropdownMenuItem>
        <DropdownMenuItem render={<Link href="/" />}>
          <House /> Landing page
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={signOut}>
          <LogOut /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Sidebar({ collapsed, onToggle, pathname }: { collapsed: boolean; onToggle: () => void; pathname: string }) {
  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 64 : 248 }}
      transition={{ duration: 0.35, ease }}
      className="sticky top-0 hidden h-dvh shrink-0 flex-col overflow-hidden px-2.5 py-3 lg:flex"
    >
      <div className={cn("flex h-9 items-center", collapsed ? "justify-center" : "justify-between pl-2")}>
        {collapsed ? (
          <Link href="/dashboard" aria-label="CodeTalk home">
            <LogoMark />
          </Link>
        ) : (
          <Logo />
        )}
        {!collapsed && (
          <button
            type="button"
            onClick={onToggle}
            title="Collapse sidebar (⌘B)"
            aria-label="Collapse sidebar"
            className="grid size-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-foreground/[0.05] hover:text-foreground"
          >
            <PanelLeft className="size-3.5" />
          </button>
        )}
      </div>

      <Link
        href="/interviews/new"
        title={collapsed ? "New interview" : undefined}
        className={buttonVariants({
          shape: "soft",
          className: cn("mt-4 w-full", collapsed ? "px-0" : "justify-start"),
        })}
      >
        <Plus />
        {!collapsed && (
          <>
            New interview
            <kbd className="ml-auto rounded bg-primary-foreground/15 px-1.5 py-px text-micro text-primary-foreground/80">
              N
            </kbd>
          </>
        )}
      </Link>

      <nav aria-label="App" className="mt-6">
        {!collapsed && <GroupLabel>Main</GroupLabel>}
        <ul className="grid gap-0.5">
          {NAV.map((item) => (
            <NavLink key={item.href} item={item} active={isActive(pathname, item.href)} collapsed={collapsed} />
          ))}
        </ul>
      </nav>

      <AnimatePresence initial={false}>
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { delay: 0.15 } }}
            exit={{ opacity: 0, transition: { duration: 0.1 } }}
            className="flex min-h-0 flex-1 flex-col overflow-y-auto"
          >
            <Recent pathname={pathname} />
          </motion.div>
        )}
      </AnimatePresence>

      <div className={cn("mt-auto pt-3", collapsed && "flex flex-col items-center gap-1")}>
        {!collapsed && <SourceStatus />}
        {collapsed && (
          <button
            type="button"
            onClick={onToggle}
            title="Expand sidebar (⌘B)"
            aria-label="Expand sidebar"
            className="grid size-8 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-foreground/[0.05] hover:text-foreground"
          >
            <PanelLeft className="size-3.5" />
          </button>
        )}
        <div className={cn("flex items-center gap-1", collapsed && "flex-col")}>
          <div className={cn(!collapsed && "min-w-0 flex-1")}>
            <UserMenu compact={collapsed} />
          </div>
          <ModeToggle />
        </div>
      </div>
    </motion.aside>
  );
}

function crumbFor(pathname: string): string[] {
  if (CRUMB[pathname]) return [CRUMB[pathname]!];
  if (pathname.startsWith("/interviews/")) return ["History", "Report"];
  return [];
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, toggle] = useCollapsed();
  const crumbs = crumbFor(pathname);

  // "N" starts a new interview from anywhere that isn't a text field.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      if (t?.closest("input, textarea, select, [contenteditable=true], [role=menu], [role=listbox]")) return;
      if (e.key.toLowerCase() === "n") router.push("/interviews/new");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);

  return (
    <div className="min-h-dvh bg-muted lg:flex">
      <Sidebar collapsed={collapsed} onToggle={toggle} pathname={pathname} />

      <div className="min-w-0 flex-1 lg:py-2 lg:pr-2">
        <div className="min-h-dvh bg-background lg:min-h-[calc(100dvh-1rem)] lg:rounded-[16px] lg:border lg:border-border lg:shadow-[0_1px_2px_oklch(0_0_0/3%)]">
          {/* Top bar: breadcrumbs on desktop, logo and account on phones. */}
          <header className="sticky top-0 z-40 flex h-12 items-center justify-between border-b border-border bg-background/80 px-4 backdrop-blur-md sm:px-6 lg:rounded-t-[16px]">
            <div className="lg:hidden">
              <Logo />
            </div>
            <nav aria-label="Breadcrumb" className="hidden items-center gap-2 text-caption lg:flex">
              <span className="text-muted-foreground">CodeTalk</span>
              {crumbs.map((c, i) => (
                <span key={c} className="flex items-center gap-2">
                  <span className="text-foreground/20">/</span>
                  <span className={i === crumbs.length - 1 ? "text-foreground" : "text-muted-foreground"}>{c}</span>
                </span>
              ))}
            </nav>
            <div className="flex items-center gap-1">
              {pathname !== "/interviews/new" && (
                <Link
                  href="/interviews/new"
                  className={cn(buttonVariants({ variant: "outline", size: "sm", shape: "soft" }), "hidden h-7 lg:inline-flex")}
                >
                  <Plus /> New
                </Link>
              )}
              <div className="flex items-center gap-1 lg:hidden">
                <ModeToggle />
                <UserMenu compact />
              </div>
            </div>
          </header>

          <main className="px-4 pt-6 pb-28 sm:px-8 sm:pt-8 lg:pb-14">
            <div className="mx-auto max-w-6xl">{children}</div>
          </main>
        </div>
      </div>

      {/* Phone bottom tabs */}
      <nav aria-label="App" className="glass fixed inset-x-3 bottom-3 z-40 rounded-2xl bg-card/85 lg:hidden">
        <ul className="grid grid-cols-5">
          {[NAV[0]!, NAV[1]!, { href: "/interviews/new", label: "New", icon: Plus }, NAV[2]!, NAV[3]!].map(
            ({ href, label, icon: Icon }) => {
              const active = isActive(pathname, href);
              const isNew = href === "/interviews/new";
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-label={label}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex flex-col items-center gap-1 py-2.5 text-micro",
                      active ? "text-foreground" : "text-muted-foreground",
                    )}
                  >
                    <span
                      className={cn(
                        "grid place-items-center rounded-full",
                        isNew ? "size-7 bg-foreground text-background" : "size-5",
                      )}
                    >
                      <Icon className="size-3.5" />
                    </span>
                    {!isNew && label}
                  </Link>
                </li>
              );
            },
          )}
        </ul>
      </nav>
    </div>
  );
}
