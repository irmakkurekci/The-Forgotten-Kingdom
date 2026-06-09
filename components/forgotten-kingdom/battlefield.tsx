"use client"

/**
 * components/forgotten-kingdom/battlefield.tsx
 * ----------------------------------------------------------------------------
 * The arena where the knights line up and get sorted. -irm
 *
 * It receives the CURRENT frame data (order + which indices are comparing /
 * sorted) and renders one <KnightBar /> per knight. All the "what should this
 * knight look like right now" logic lives here so KnightBar stays simple. -irm
 */

import { AnimatePresence } from "framer-motion"
import { KnightBar } from "./knight-bar"
import type { Knight } from "@/lib/types"

type BattlefieldProps = {
  order: Knight[]
  comparing: [number, number] | null
  sorted: number[]
}

export function Battlefield({ order, comparing, sorted }: BattlefieldProps) {
  // Find the strongest knight so bar heights are scaled relative to it. -irm
  // `Math.max(...numbers)` spreads the array into arguments. -irm
  const maxPower = Math.max(...order.map((k) => k.power), 1)

  return (
    <section
      aria-label="Knight ranking battlefield"
      className="relative overflow-hidden rounded-xl border border-border bg-card/60 bg-rune-grid p-4 shadow-2xl backdrop-blur-sm sm:p-6"
    >
      {/* Decorative fog wash sitting above the rune grid. -irm */}
      <div className="pointer-events-none absolute inset-0 bg-fog" aria-hidden />

      {/* The bars area. We give it a fixed-ish height and align bars to the
          bottom so taller power = taller banner growing upward. -irm */}
      <div className="relative flex h-[340px] items-end justify-center gap-2 sm:h-[420px] sm:gap-3">
        {/* AnimatePresence lets exiting items animate out when the army count
            changes. Combined with `layout` on each bar, reordering is smooth. -irm */}
        <AnimatePresence mode="popLayout">
          {order.map((knight, index) => {
            // Decide this knight's visual state for the current frame. -irm
            const isComparing =
              comparing !== null &&
              (index === comparing[0] || index === comparing[1])
            const isSorted = sorted.includes(index)
            const state = isSorted
              ? "sorted"
              : isComparing
                ? "comparing"
                : "idle"

            return (
              <KnightBar
                // KEY = knight.id (stable!) so React/Framer follow the SAME
                // knight as it slides to a new index. Using `index` as the key
                // here would break the reordering animation — a classic bug. -irm
                key={knight.id}
                knight={knight}
                maxPower={maxPower}
                state={state}
                // Rank counts from the front: index 0 is rank #1. -irm
                rank={index + 1}
              />
            )
          })}
        </AnimatePresence>
      </div>
    </section>
  )
}
