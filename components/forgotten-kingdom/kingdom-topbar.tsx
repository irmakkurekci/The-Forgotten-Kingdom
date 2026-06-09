"use client"

/**
 * components/forgotten-kingdom/kingdom-topbar.tsx
 * ----------------------------------------------------------------------------
 * The slim bar across the top of the content area. -irm
 *
 * It shows the menu button (mobile only), the current realm's subject, and a
 * quick Scholar Mode toggle so the lesson switch is always reachable. -irm
 */

import { Menu, GraduationCap, Crown } from "lucide-react"
import { useKingdom } from "./kingdom-context"
import { getRealm } from "@/lib/realms"
import { cn } from "@/lib/utils"

export function KingdomTopbar() {
  const { view, scholarMode, toggleScholarMode, setSidebarOpen, goHome } =
    useKingdom()
  // On the home view there is no single "subject"; we show a kingdom-wide
  // label instead of a realm's lesson topic. -irm
  const isHome = view === "home"
  const realm = isHome ? null : getRealm(view)

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-border/60 bg-background/70 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-10">
      <div className="flex items-center gap-3">
        {/* Hamburger opens the drawer on small screens only. -irm */}
        <button
          onClick={() => setSidebarOpen(true)}
          className="rounded-md border border-border bg-card/60 p-2 text-foreground hover:bg-card lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Crown shows on mobile (where the sidebar brand is hidden) and
            doubles as a "return home" button. -irm */}
        <button
          onClick={goHome}
          className="rounded-md border border-primary/40 bg-primary/10 p-1.5 text-primary transition-shadow hover:shadow-[0_0_12px_var(--color-primary)] lg:hidden"
          aria-label="Return to the home realm"
        >
          <Crown className="h-4 w-4" aria-hidden />
        </button>

        <div className="flex flex-col">
          <span className="text-xs uppercase tracking-widest text-muted-foreground">
            {isHome ? "Kingdom Overview" : realm!.subject}
          </span>
          <span className="font-serif text-sm font-semibold leading-tight text-foreground">
            {isHome ? "The Forgotten Kingdom" : realm!.name}
          </span>
        </div>
      </div>

      <button
        onClick={toggleScholarMode}
        role="switch"
        aria-checked={scholarMode}
        className={cn(
          "flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
          scholarMode
            ? "border-accent/50 bg-accent/10 text-accent"
            : "border-border bg-card/50 text-muted-foreground hover:text-foreground",
        )}
      >
        <GraduationCap className="h-4 w-4" aria-hidden />
        <span className="hidden sm:inline">
          Scholar Mode {scholarMode ? "On" : "Off"}
        </span>
      </button>
    </header>
  )
}
