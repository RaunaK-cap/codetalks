"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { motion } from "motion/react";
import {
  ChevronRight,
  History,
  House,
  LogOut,
  Plus,
  Settings,
  SquarePen,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { GithubIcon, Logo, LogoMark } from "@/components/logo";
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
import { authClient } from "@/lib/auth-client";
import { useMe } from "@/lib/me";
import { cn } from "@/lib/utils";

type NavItem = { href: string; label: string; icon: LucideIcon | typeof GithubIcon; meta?: string };

const MAIN: NavItem[] = [
  { href: "/dashboard", label: "Overview", icon: House },
  { href: "/interviews/new", label: "New interview", icon: SquarePen },
  { href: "/history", label: "History", icon: History },
];

const CRUMB: Record<string, string> = {
  "/dashboard": "Overview",
  "/history": "History",
  "/sources": "Sources",
  "/settings": "Settings",
  "/interviews/new": "New interview",
};

const spring = { type: "spring", stiffness: 500, damping: 40 } as const;

function isActive(pathname: string, href: string) {
  if (href === "/history") return pathname === "/history" || /^\/interviews\/(?!new)/.test(pathname);
  return pathname === href || pathname.startsWith(`${href}/`);
}

function Section({ label, action, children }: { label: string; action?: ReactNode; children: ReactNode }) {
  return (
    <div className="mt-5">
      <div className="flex items-center justify-between px-2.5 pb-1.5">
        <p className="text-micro font-medium tracking-[0.06em] text-muted-foreground uppercase">{label}</p>
        {action}
      </div>
      <ul className="grid gap-0.5">{children}</ul>
    </div>
  );
}

function NavLink({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = item.icon;
  return (
    <li className="relative">
      {active && (
        <>
          <motion.span layoutId="nav-active" className="absolute inset-0 rounded-lg bg-foreground/[0.05]" transition={spring} />
          {/* marker on the sidebar's outer edge, as in the reference */}
          <motion.span layoutId="nav-marker" className="absolute top-1.5 bottom-1.5 -left-3 w-[3px] rounded-r-full bg-foreground" transition={spring} />
        </>
      )}
      <Link
        href={item.href}
        aria-current={active ? "page" : undefined}
        className={cn(
          "relative flex h-8 items-center gap-2.5 rounded-lg px-2.5 text-label transition-colors",
          active ? "font-medium text-foreground" : "text-foreground/70 hover:bg-foreground/[0.03] hover:text-foreground",
        )}
      >
        <Icon className="size-3.5 shrink-0" />
        <span className="flex-1 truncate">{item.label}</span>
        {item.meta && <span className="truncate text-caption text-muted-foreground">{item.meta}</span>}
        {active && <ChevronRight className="size-3.5 text-muted-foreground" />}
      </Link>
    </li>
  );
}

function UserMenu({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const { user, candidate, mutate } = useMe();
  const name = user?.name || candidate?.github?.name || candidate?.github?.login || "";
  const image = user?.image ?? candidate?.github?.avatarUrl;

  const signOut = async () => {
    await authClient.signOut();
    await mutate(undefined, { revalidate: false });
    router.replace("/auth");
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          "flex items-center gap-2.5 rounded-lg text-left transition-colors outline-none hover:bg-foreground/[0.04] focus-visible:ring-4 focus-visible:ring-foreground/10",
          compact ? "p-1" : "w-full p-2",
        )}
      >
        <Avatar className={compact ? "size-7" : "size-8"}>
          {image && <AvatarImage src={image} alt="" />}
          <AvatarFallback className="bg-foreground text-caption text-background">
            {(name || "?").slice(0, 1).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        {!compact && (
          <>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-label font-medium">{name || "…"}</span>
              <span className="block truncate text-caption text-muted-foreground">{user?.email ?? ""}</span>
            </span>
            <ChevronRight className="size-3.5 text-muted-foreground" />
          </>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align={compact ? "end" : "start"} side={compact ? "bottom" : "right"} className="w-52">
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

function Sidebar({ pathname }: { pathname: string }) {
  const { candidate } = useMe();
  const sources: NavItem[] = [
    { href: "/sources", label: "GitHub", icon: GithubIcon, meta: candidate?.github ? `@${candidate.github.login}` : "Connect" },
    { href: "/sources#linkedin", label: "LinkedIn", icon: UserRound, meta: candidate?.linkedin ? "Added" : "Optional" },
  ];

  return (
    <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-border bg-card px-3 py-3 lg:flex">
      <Link href="/dashboard" className="flex items-center gap-2.5 rounded-lg p-1.5 hover:bg-foreground/[0.03]">
        <LogoMark className="size-8 rounded-[9px]" />
        <span className="min-w-0">
          <span className="block text-title leading-tight font-semibold">CodeTalk</span>
          <span className="block text-caption text-muted-foreground">Interview practice</span>
        </span>
      </Link>

      <div className="mt-3 border-t border-border" />

      <nav aria-label="App" className="flex-1">
        <Section label="Main">
          {MAIN.map((item) => (
            <NavLink key={item.href} item={item} active={isActive(pathname, item.href)} />
          ))}
        </Section>

        <Section
          label="Sources"
          action={
            <Link href="/sources" aria-label="Manage sources" className="text-muted-foreground hover:text-foreground">
              <Plus className="size-3.5" />
            </Link>
          }
        >
          {sources.map((item) => (
            <NavLink key={item.label} item={item} active={item.label === "GitHub" && pathname === "/sources"} />
          ))}
        </Section>
      </nav>

      <ul className="grid gap-0.5">
        <NavLink item={{ href: "/settings", label: "Settings", icon: Settings }} active={pathname === "/settings"} />
      </ul>

      <div className="mt-3 border-t border-border pt-3">
        <UserMenu />
      </div>
    </aside>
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
    <div className="min-h-dvh bg-background lg:flex">
      <Sidebar pathname={pathname} />

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-40 flex h-12 items-center justify-between border-b border-border bg-background/85 px-4 backdrop-blur-md sm:px-6">
          <div className="lg:hidden">
            <Logo />
          </div>
          <nav aria-label="Breadcrumb" className="hidden items-center gap-2 text-label lg:flex">
            <span className="text-muted-foreground">CodeTalk</span>
            {crumbs.map((c, i) => (
              <span key={c} className="flex items-center gap-2">
                <span className="text-foreground/20">/</span>
                <span className={i === crumbs.length - 1 ? "text-foreground" : "text-muted-foreground"}>{c}</span>
              </span>
            ))}
          </nav>
          <div className="flex items-center gap-1.5">
            <ModeToggle />
            {pathname !== "/interviews/new" && (
              <Link href="/interviews/new" className={cn(buttonVariants({ size: "sm" }), "hidden h-7 px-2.5 text-label lg:inline-flex")}>
                <Plus /> New interview
              </Link>
            )}
            <div className="lg:hidden">
              <UserMenu compact />
            </div>
          </div>
        </header>

        <main className="px-4 pt-6 pb-28 sm:px-8 sm:pt-7 lg:pb-14">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>

      {/* Phone bottom tabs */}
      <nav aria-label="App" className="glass fixed inset-x-3 bottom-3 z-40 rounded-2xl bg-card/85 lg:hidden">
        <ul className="grid grid-cols-4">
          {[MAIN[0]!, MAIN[1]!, MAIN[2]!, { href: "/settings", label: "Settings", icon: Settings }].map(
            ({ href, label, icon: Icon }) => {
              const active = isActive(pathname, href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex flex-col items-center gap-1 py-2.5 text-micro",
                      active ? "text-foreground" : "text-muted-foreground",
                    )}
                  >
                    <Icon className="size-4" />
                    {label === "New interview" ? "New" : label}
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
