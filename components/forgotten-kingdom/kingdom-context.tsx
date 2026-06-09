"use client"

// The "global brain" for navigation + Scholar Mode. -irm
// We use React Context so ANY component (sidebar, header, a realm page, a help
// button) can read the active realm or toggle Scholar Mode without us passing
// props down through ten layers. That prop-passing problem is called "prop
// drilling", and Context is the standard cure for app-wide state. -irm

import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react"
import type { RealmId } from "@/lib/realms"

// The app is a single route. "Where am I?" is therefore just a piece of state.
// A view is EITHER the cinematic landing page ("home") OR one of the realms. -irm
export type KingdomView = "home" | RealmId

type KingdomContextValue = {
  /** Which screen the user is currently viewing: home, or a specific realm. -irm */
  view: KingdomView
  /** Travel to a realm (or back to "home"). Also closes the mobile drawer. -irm */
  navigate: (view: KingdomView) => void
  /** Convenience: jump straight to the cinematic home page. -irm */
  goHome: () => void
  /** Scholar Mode shows extra educational explanations everywhere. -irm */
  scholarMode: boolean
  toggleScholarMode: () => void
  /** Whether the mobile sidebar drawer is open. -irm */
  sidebarOpen: boolean
  setSidebarOpen: (open: boolean) => void
  /** Whether the DESKTOP sidebar is collapsed to an icons-only rail. -irm */
  collapsed: boolean
  toggleCollapsed: () => void
}

// Create the context. The default is `null` so we can detect (and loudly warn)
// if someone forgets to wrap their tree in <KingdomProvider>. -irm
const KingdomContext = createContext<KingdomContextValue | null>(null)

export function KingdomProvider({ children }: { children: ReactNode }) {
  // Start on the cinematic landing page — the "opening chapter" of the game. -irm
  const [view, setView] = useState<KingdomView>("home")
  // Scholar Mode defaults ON so first-time visitors get the teaching. -irm
  const [scholarMode, setScholarMode] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  // Desktop rail starts expanded; the user can collapse it for more space. -irm
  const [collapsed, setCollapsed] = useState(false)

  // Navigating anywhere should also dismiss the mobile drawer so the user
  // isn't left staring at the menu after they pick a destination. -irm
  const navigate = (next: KingdomView) => {
    setView(next)
    setSidebarOpen(false)
  }

  const value: KingdomContextValue = {
    view,
    navigate,
    goHome: () => navigate("home"),
    scholarMode,
    toggleScholarMode: () => setScholarMode((s) => !s),
    sidebarOpen,
    setSidebarOpen,
    collapsed,
    toggleCollapsed: () => setCollapsed((c) => !c),
  }

  return (
    <KingdomContext.Provider value={value}>{children}</KingdomContext.Provider>
  )
}

// A tiny custom hook so components just call `useKingdom()` instead of
// importing both useContext AND the context object every time. -irm
export function useKingdom() {
  const ctx = useContext(KingdomContext)
  if (!ctx) {
    throw new Error("useKingdom must be used inside <KingdomProvider>")
  }
  return ctx
}
