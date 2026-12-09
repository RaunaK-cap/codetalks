"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { EllipsisVerticalIcon, LogOutIcon, Settings2Icon } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "@/components/ui/sidebar"
import { authClient } from "@/lib/auth-client"
import { useMe } from "@/lib/me"

export function NavUser() {
  const { isMobile } = useSidebar()
  const router = useRouter()
  const { user, candidate, mutate } = useMe()
  const name = user?.name || candidate?.github?.name || candidate?.github?.login || ""
  const email = user?.email ?? ""
  const avatar = user?.image ?? candidate?.github?.avatarUrl ?? undefined
  const initial = (name || "?").slice(0, 1).toUpperCase()

  const signOut = async () => {
    await authClient.signOut()
    await mutate(undefined, { revalidate: false })
    router.replace("/auth")
  }

  const who = (
    <>
      <Avatar className="size-8 rounded-lg">
        {avatar && <AvatarImage src={avatar} alt="" />}
        <AvatarFallback className="rounded-lg">{initial}</AvatarFallback>
      </Avatar>
      <div className="grid flex-1 text-left leading-tight">
        <span className="truncate text-label font-medium">{name || "…"}</span>
        <span className="truncate text-caption text-muted-foreground">{email}</span>
      </div>
    </>
  )

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger render={<SidebarMenuButton size="lg" className="text-sidebar-foreground aria-expanded:bg-sidebar-foreground/[0.05]" />}>
            {who}
            <EllipsisVerticalIcon className="ml-auto size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent className="min-w-56" side={isMobile ? "bottom" : "right"} align="end" sideOffset={4}>
            <DropdownMenuGroup>
              <DropdownMenuLabel className="p-0 font-normal">
                <div className="flex items-center gap-2 px-1 py-1.5">{who}</div>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem render={<Link href="/settings" />}>
              <Settings2Icon />
              Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={signOut}>
              <LogOutIcon />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
