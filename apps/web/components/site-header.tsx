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

/* White on the sky. Only once the page has drawn its sky, so a loading page keeps the plain header. */
const skyButton = "group-has-[.page-sky]/inset:text-white/85 group-has-[.page-sky]/inset:hover:bg-white/10 group-has-[.page-sky]/inset:hover:text-white"

export function SiteHeader() {
  const pathname = usePathname()
  const title = TITLES[pathname] ?? (pathname.startsWith("/interviews/") ? "Report" : "")

  return (
    <header className="flex h-(--header-height) shrink-0 items-center gap-2 border-b group-has-[.page-sky]/inset:border-white/15 group-has-[.page-sky]/inset:text-white transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
      <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
        <SidebarTrigger className={`-ml-1 ${skyButton}`} />
        <Separator orientation="vertical" className="mx-2 h-4 data-vertical:self-auto group-has-[.page-sky]/inset:bg-white/25" />
        <h1 className="text-body-sm font-medium">{title}</h1>
        <div className="ml-auto flex items-center gap-1.5">
          <ModeToggle className={skyButton} />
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
