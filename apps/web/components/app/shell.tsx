"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { AppSidebar } from "@/components/app-sidebar";
import { SiteHeader } from "@/components/site-header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

/* Every signed-in page: the shadcn dashboard-01 sidebar and header around the page. */
export function AppShell({ children }: { children: ReactNode }) {
  const router = useRouter();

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
    <SidebarProvider
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 54)",
          "--header-height": "calc(var(--spacing) * 12)",
        } as React.CSSProperties
      }
    >
      <AppSidebar variant="inset" />
      <SidebarInset className="isolate overflow-hidden">
        {/* Short sky behind the header while a page loads; each page's own PageSky covers it. */}
        <div aria-hidden className="page-sky pointer-events-none absolute inset-x-0 top-0 -z-10 h-56" />
        <SiteHeader />
        <div className="@container/main flex flex-1 flex-col px-4 py-5 lg:px-6 lg:py-6">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
