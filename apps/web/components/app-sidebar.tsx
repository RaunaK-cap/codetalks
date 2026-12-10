"use client"

import * as React from "react"
import Link from "next/link"
import { FolderGit2Icon, HistoryIcon, LayoutDashboardIcon, SquarePenIcon, Settings2Icon } from "lucide-react"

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
  const { candidate } = useMe()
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
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
    </Sidebar>
  )
}
