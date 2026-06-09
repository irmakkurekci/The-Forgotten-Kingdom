"use client"

/**
 * components/forgotten-kingdom/kingdom-sidebar.tsx
 * ----------------------------------------------------------------------------
 * The fantasy navigation rail — now COLLAPSIBLE. -irm
 *
 * It lists every realm (from lib/realms.ts) and lets the user travel between
 * them. It also hosts the "Scholar Mode" toggle and the clickable kingdom
 * crest that returns to the cinematic Home Realm. All of its data comes from
 * the KingdomContext, so it never needs props. -irm
 *
 * Responsive behaviour:
 *   - On large screens it's a permanent column that can COLLAPSE to an
 *     icons-only rail (width animates from 16rem -> 5rem). -irm
 *   - On small screens it slides in as a drawer controlled by `sidebarOpen`. -irm
 *
 * Animation strategy (Framer Motion):
 *   - The desktop rail animates its `width` between expanded/collapsed. -irm
 *   - Text labels fade + shrink out via <AnimatePresence> when collapsing so
 *     icons stay perfectly visible the whole time. -irm
 */

import { motion, AnimatePresence } from "framer-motion"
import {
  Crown,
  GraduationCap,
  X,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react"
import { REALMS } from "@/lib/realms"
import { useKingdom } from "./kingdom-context"
import { cn } from "@/lib/utils"

export function KingdomSidebar() {
  const {
    view,
    navigate,
    goHome,
    scholarMode,
    toggleScholarMode,
    sidebarOpen,
    setSidebarOpen,
    collapsed,
    toggleCollapsed,
  } = useKingdom()

  // ----- The clickable kingdom crest (returns to Home Realm). -----
  // `compact` lets the mobile drawer always show the full label even though
  // the desktop rail might be collapsed. -irm
  const Brand = ({ compact }: { compact?: boolean }) => {
    const showLabel = compact ? true : !collapsed
    return (
      <button
        onClick={goHome}
        aria-current={view === "home" ? "page" : undefined}
        aria-label="The Forgotten Kingdom — return to the home realm"
        className={cn(
          "group flex items-center gap-2.5 rounded-lg p-1 text-left transition-colors hover:opacity-90",
          showLabel ? "" : "justify-center",
        )}
      >
        {/* The crest glows brighter when Home is the active view. -irm */}
        <span
          className={cn(
            "shrink-0 rounded-lg border p-2 transition-all",
            view === "home"
              ? "border-primary/60 bg-primary/15 text-primary shadow-[0_0_14px_var(--color-primary)]"
              : "border-primary/40 bg-primary/10 text-primary group-hover:shadow-[0_0_12px_var(--color-primary)]",
          )}
        >
          <Crown className="h-5 w-5" aria-hidden />
        </span>
        <AnimatePresence initial={false}>
          {showLabel && (
            <motion.span
              key="brand-label"
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: "auto" }}
              exit={{ opacity: 0, width: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden whitespace-nowrap font-serif text-sm font-bold leading-tight text-primary"
            >
              The Forgotten
              <br />
              Kingdom
            </motion.span>
          )}
        </AnimatePresence>
      </button>
    )
  }

  // ----- The realm navigation buttons. -----
  // `compact` (mobile drawer) always shows labels; desktop respects collapse. -irm
  const Nav = ({ compact }: { compact?: boolean }) => {
    const showLabels = compact ? true : !collapsed
    return (
      <nav className="flex flex-col gap-1.5" aria-label="Realms of the kingdom">
        {REALMS.map((realm) => {
          const Icon = realm.icon
          const isActive = realm.id === view
          return (
            <button
              key={realm.id}
              onClick={() => navigate(realm.id)}
              aria-current={isActive ? "page" : undefined}
              aria-label={`Enter ${realm.name}`}
              title={collapsed && !compact ? realm.name : undefined}
              className={cn(
                "group relative flex items-center rounded-lg border py-2.5 text-left transition-colors",
                showLabels ? "gap-3 px-3" : "justify-center px-2",
                isActive
                  ? "border-primary/50 bg-primary/10 text-primary"
                  : "border-transparent text-muted-foreground hover:border-border hover:bg-card/60 hover:text-foreground",
              )}
            >
              {/* Glowing active marker on the left edge. -irm */}
              {isActive && (
                <motion.span
                  layoutId="realm-active-marker"
                  className="absolute left-0 top-1/2 h-7 w-1 -translate-y-1/2 rounded-full bg-primary shadow-[0_0_10px_var(--color-primary)]"
                />
              )}
              <Icon
                className={cn(
                  "h-5 w-5 shrink-0",
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground group-hover:text-foreground",
                )}
                aria-hidden
              />
              {/* Labels fade away when the rail collapses; icons remain. -irm */}
              <AnimatePresence initial={false}>
                {showLabels && (
                  <motion.span
                    key="label"
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: "auto" }}
                    exit={{ opacity: 0, width: 0 }}
                    transition={{ duration: 0.18 }}
                    className="flex flex-col overflow-hidden"
                  >
                    <span className="whitespace-nowrap font-serif text-sm font-semibold leading-tight">
                      {realm.name}
                    </span>
                    <span className="whitespace-nowrap text-xs leading-tight opacity-70">
                      {realm.tagline}
                    </span>
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          )
        })}
      </nav>
    )
  }

  // ----- The Scholar Mode toggle. Collapses to a single icon button. -----
  const ScholarToggle = ({ compact }: { compact?: boolean }) => {
    const showLabel = compact ? true : !collapsed
    return (
      <button
        onClick={toggleScholarMode}
        role="switch"
        aria-checked={scholarMode}
        aria-label="Toggle Scholar Mode"
        title={collapsed && !compact ? "Scholar Mode" : undefined}
        className={cn(
          "flex w-full items-center rounded-lg border py-2.5 text-left transition-colors",
          showLabel ? "justify-between gap-3 px-3" : "justify-center px-2",
          scholarMode
            ? "border-accent/50 bg-accent/10"
            : "border-border bg-card/40 hover:bg-card/70",
        )}
      >
        <span className="flex items-center gap-2.5">
          <GraduationCap
            className={cn(
              "h-5 w-5 shrink-0",
              scholarMode ? "text-accent" : "text-muted-foreground",
            )}
            aria-hidden
          />
          {showLabel && (
            <span className="flex flex-col">
              <span className="text-sm font-semibold leading-tight">
                Scholar Mode
              </span>
              <span className="text-xs leading-tight text-muted-foreground">
                {scholarMode ? "Lessons revealed" : "Lessons hidden"}
              </span>
            </span>
          )}
        </span>
        {/* The little sliding track only shows when there's room for it. -irm */}
        {showLabel && (
          <span
            className={cn(
              "relative h-5 w-9 shrink-0 rounded-full transition-colors",
              scholarMode ? "bg-accent" : "bg-muted",
            )}
          >
            <motion.span
              layout
              transition={{ type: "spring", stiffness: 500, damping: 32 }}
              className={cn(
                "absolute top-0.5 h-4 w-4 rounded-full bg-background shadow",
                scholarMode ? "left-[18px]" : "left-0.5",
              )}
            />
          </span>
        )}
      </button>
    )
  }

  // The shared inner content of the sidebar (brand + collapse btn + nav +
  // toggle). `compact` is true inside the mobile drawer. -irm
  const Content = ({ compact }: { compact?: boolean }) => (
    <div className="flex h-full flex-col gap-6 p-4">
      <div
        className={cn(
          "flex items-center gap-2",
          // When collapsed on desktop, stack the crest above the toggle so
          // both stay centered in the narrow rail. -irm
          !compact && collapsed ? "flex-col" : "justify-between",
        )}
      >
        <Brand compact={compact} />

        {/* DESKTOP collapse/expand button. Hidden inside the mobile drawer. -irm */}
        {!compact && (
          <button
            onClick={toggleCollapsed}
            className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand" : "Collapse"}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-5 w-5" />
            ) : (
              <PanelLeftClose className="h-5 w-5" />
            )}
          </button>
        )}

        {/* MOBILE close button. Only inside the drawer. -irm */}
        {compact && (
          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-md p-1 text-muted-foreground hover:bg-card hover:text-foreground"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto overflow-x-hidden">
        <Nav compact={compact} />
      </div>

      <div className="border-t border-border pt-4">
        <ScholarToggle compact={compact} />
      </div>
    </div>
  )

  return (
    <>
      {/* DESKTOP: a permanent column whose WIDTH animates on collapse. -irm */}
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? "5rem" : "16rem" }}
        transition={{ type: "spring", stiffness: 260, damping: 30 }}
        className="hidden shrink-0 overflow-hidden border-r border-border/60 bg-sidebar/70 backdrop-blur-sm lg:block"
      >
        <Content />
      </motion.aside>

      {/* MOBILE: a slide-in drawer + dark backdrop. -irm */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 z-40 bg-background/70 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 34 }}
              className="fixed inset-y-0 left-0 z-50 w-64 border-r border-border bg-sidebar lg:hidden"
            >
              <Content compact />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
