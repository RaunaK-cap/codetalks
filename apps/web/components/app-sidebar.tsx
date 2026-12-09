"use client"

import * as React from "react"
import Link from "next/link"
import { HistoryIcon, LayoutDashboardIcon, Settings2Icon, UserRoundIcon } from "lucide-react"

import { GithubIcon, LogoMark } from "@/components/logo"
import { NavDocuments } from "@/components/nav-documents"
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
import { useMe } from "@/lib/me"

const navMain = [
  { title: "Overview", url: "/dashboard", icon: <LayoutDashboardIcon /> },
  { title: "History", url: "/history", icon: <HistoryIcon /> },
]

const navSecondary = [{ title: "Settings", url: "/settings", icon: <Settings2Icon /> }]

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { candidate } = useMe()
  const sources = [
    {
      name: "GitHub",
      url: "/sources",
      icon: <GithubIcon />,
      meta: candidate?.github ? `@${candidate.github.login}` : "Connect",
    },
    {
      name: "LinkedIn",
      url: "/sources#linkedin",
      icon: <UserRoundIcon />,
      meta: candidate?.linkedin ? "Added" : "Optional",
    },
  ]

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            {/* The logo goes back to the landing page. */}
            <SidebarMenuButton className="data-[slot=sidebar-menu-button]:p-1.5!" render={<Link href="/" />}>
              <LogoMark className="size-5!" />
              <span className="text-title font-semibold">CodeTalk</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navMain} />
        <NavDocuments items={sources} />
        <NavSecondary items={navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
    </Sidebar>
  )
}
