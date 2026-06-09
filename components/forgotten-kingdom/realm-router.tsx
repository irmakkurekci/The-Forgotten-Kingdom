"use client"

/**
 * components/forgotten-kingdom/realm-router.tsx
 * ----------------------------------------------------------------------------
 * The "client-side router". -irm
 *
 * Instead of separate URLs/pages, we keep the whole app on one route and swap
 * which view is shown based on `view` from context (either the cinematic
 * "home" landing page or one of the realms). This keeps the animated world
 * background alive (no full page reload) and lets us animate the transition
 * between views. -irm
 *
 * `AnimatePresence` + a `key` is the standard Framer Motion pattern for
 * "animate the old thing out, then the new thing in". When the key changes,
 * React unmounts the old realm and mounts the new one. -irm
 */

import { AnimatePresence, motion } from "framer-motion"
import { useKingdom } from "./kingdom-context"
import { HomeRealm } from "@/components/realms/home-realm"
import { SortingRealm } from "@/components/realms/sorting-realm"
import { RoadsRealm } from "@/components/realms/roads-realm"
import { DungeonRealm } from "@/components/realms/dungeon-realm"
import { NetworkRealm } from "@/components/realms/network-realm"
import { AdvisorRealm } from "@/components/realms/advisor-realm"
import type { KingdomView } from "./kingdom-context"

// Map each view id to the component that renders it. "home" is the cinematic
// landing page; the rest are the realms. Adding a realm later is one new entry
// here + one entry in lib/realms.ts. -irm
const VIEWS: Record<KingdomView, () => React.ReactElement> = {
  home: HomeRealm,
  sorting: SortingRealm,
  roads: RoadsRealm,
  dungeon: DungeonRealm,
  network: NetworkRealm,
  advisor: AdvisorRealm,
}

export function RealmRouter() {
  const { view } = useKingdom()
  const ActiveView = VIEWS[view]

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={view}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -12 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
      >
        <ActiveView />
      </motion.div>
    </AnimatePresence>
  )
}
