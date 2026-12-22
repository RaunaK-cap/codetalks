"use client"

import * as React from "react"
import Link from "next/link"
import { FolderGit2Icon, HistoryIcon, InfinityIcon, LayoutDashboardIcon, SquarePenIcon, Settings2Icon } from "lucide-react"

import { LogoMark } from "@/components/logo"
import { NavMain } from "@/components/nav-main"
import { NavSecondary } from "@/components/nav-secondary"
import { NavUser } from "@/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { hasSource } from "@/lib/labels"
import { useMe } from "@/lib/me"

// Each item is named exactly like the page title in the header.
export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { candidate, me } = useMe()
  const credits = me?.credits
  const navMain = [
    { title: "Overview", url: "/dashboard", icon: <LayoutDashboardIcon /> },
    { title: "New interview", url: "/interviews/new", icon: <SquarePenIcon /> },
    { title: "History", url: "/history", icon: <HistoryIcon /> },
    {
      title: "Sources",
      url: "/sources",
      icon: <FolderGit2Icon />,
      meta: candidate?.github ? `@${candidate.github.login}` : hasSource(candidate) ? undefined : "Add one",
    },
  ]

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            {/* Same padding and icon size as the menu items, so the logo lines up with them. Goes to the landing page. */}
            <SidebarMenuButton className="text-sidebar-foreground" render={<Link href="/" />}>
              <LogoMark className="size-4" />
              <span className="font-semibold">CodeTalk</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navMain} />
        <NavSecondary items={[{ title: "Settings", url: "/settings", icon: <Settings2Icon /> }]} className="mt-auto" />
        {credits && (
          <div role="status" className="mx-2 mb-2 rounded-lg border border-sidebar-border px-3 py-2.5">
            <div className="flex items-center justify-between text-caption font-medium">
              <span>Interview credits</span>
              {credits.unlimited ? (
                <InfinityIcon aria-hidden className="size-4" />
              ) : (
                <span className="tabular-nums">{credits.left} of {credits.total} left</span>
              )}
            </div>
            <div aria-hidden className="my-2 flex gap-1">
              {Array.from({ length: credits.total ?? 3 }, (_, i) => (
                <span
                  key={i}
                  className={`h-1 flex-1 rounded-full ${credits.unlimited || i < credits.left ? "bg-black dark:bg-white" : "bg-sidebar-border"}`}
                />
              ))}
            </div>
            <p className="text-micro text-muted-foreground">
              {credits.unlimited
                ? "Admin · Unlimited credits"
                : credits.left
                  ? "One per call. Credits never reset."
                  : "All credits used. Reports are still available."}
            </p>
          </div>
        )}
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
    </Sidebar>
  )
}
