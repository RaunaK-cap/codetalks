"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { PlusIcon } from "lucide-react"

import { ModeToggle } from "@/components/mode-toggle"
import { buttonVariants } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"

const TITLES: Record<string, string> = {
  "/dashboard": "Overview",
  "/history": "History",
  "/sources": "Sources",
  "/settings": "Settings",
  "/interviews/new": "New interview",
}

export function SiteHeader() {
  const pathname = usePathname()
  const title = TITLES[pathname] ?? (pathname.startsWith("/interviews/") ? "Report" : "")

  return (
    <header className="flex h-(--header-height) shrink-0 items-center gap-2 border-b border-white/15 text-white transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
      <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
        <SidebarTrigger className="-ml-1 text-white/85 hover:bg-white/10 hover:text-white" />
        <Separator orientation="vertical" className="mx-2 h-4 bg-white/25 data-vertical:self-auto" />
        <h1 className="text-body-sm font-medium">{title}</h1>
        <div className="ml-auto flex items-center gap-1.5">
          <ModeToggle className="text-white/85 hover:bg-white/10 hover:text-white" />
          {pathname !== "/interviews/new" && (
            <Link href="/interviews/new" className={buttonVariants({ variant: "outline", size: "sm", className: "md:hidden" })}>
              <PlusIcon /> New interview
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}
