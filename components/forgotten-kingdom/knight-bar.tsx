"use client"

/**
 * components/forgotten-kingdom/knight-bar.tsx
 * ----------------------------------------------------------------------------
 * A single knight rendered as a glowing vertical banner/bar. -irm
 *
 * This component is "presentational": it just receives props and draws them.
 * It holds NO state of its own. Dumb, predictable components like this are
 * easy to test and reason about. -irm
 */

import { motion } from "framer-motion"
import { Shield, Swords } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Knight } from "@/lib/types"

// The visual "status" of a knight at the current animation frame. -irm
type KnightState = "idle" | "comparing" | "sorted"

type KnightBarProps = {
  knight: Knight
  /** Highest power in the army — used to scale bar heights relatively. -irm */
  maxPower: number
  state: KnightState
  /** 1-based rank shown once a knight is locked in place. -irm */
  rank: number
}

export function KnightBar({ knight, maxPower, state, rank }: KnightBarProps) {
  // Convert power into a height percentage (min 18% so labels stay readable). -irm
  const heightPct = Math.max(18, (knight.power / maxPower) * 100)

  // Pick colors per state. We map states -> theme tokens so the palette stays
  // consistent: gold (idle), blood red (comparing), rune cyan (sorted). -irm
  const palette = {
    idle: "from-primary/80 to-primary/40 border-primary/60",
    comparing: "from-destructive to-destructive/60 border-destructive",
    sorted: "from-accent to-accent/50 border-accent",
  }[state]

  return (
    // `layout` is the magic prop: when this element's position in the list
    // changes, Framer Motion smoothly animates it to its new spot. -irm
    // `whileHover` gives each knight unit a little "stand to attention" lift
    // when the player points at them — a small touch that makes the army feel
    // alive and interactive. -irm
    <motion.div
      layout
      whileHover={{ y: -6, scale: 1.04 }}
      transition={{ type: "spring", stiffness: 320, damping: 28 }}
      className="group flex h-full flex-1 cursor-pointer flex-col items-center justify-end gap-2"
    >
      {/* Power value floats above the bar. -irm */}
      <span
        className={cn(
          "font-mono text-xs font-semibold tabular-nums transition-colors",
          state === "comparing"
            ? "text-destructive-foreground"
            : state === "sorted"
              ? "text-accent"
              : "text-primary",
        )}
      >
        {knight.power}
      </span>

      {/* The bar itself. We animate its HEIGHT with `animate` so generating a
          new army feels alive. The gradient + glow gives the magical feel. -irm */}
      <motion.div
        animate={{ height: `${heightPct}%` }}
        transition={{ type: "spring", stiffness: 200, damping: 24 }}
        className={cn(
          "relative w-full rounded-t-md border bg-gradient-to-t shadow-lg",
          palette,
        )}
        style={{
          // A soft glow whose strength depends on state. -irm
          boxShadow:
            state === "comparing"
              ? "0 0 22px oklch(0.55 0.2 25 / 0.6)"
              : state === "sorted"
                ? "0 0 22px oklch(0.7 0.12 200 / 0.5)"
                : "0 0 14px oklch(0.78 0.13 82 / 0.3)",
        }}
      >
        {/* A tiny icon crest near the top of each bar. -irm */}
        <span className="absolute inset-x-0 top-1 flex justify-center text-background/80">
          {state === "comparing" ? (
            <Swords className="h-3.5 w-3.5" aria-hidden />
          ) : (
            <Shield className="h-3.5 w-3.5" aria-hidden />
          )}
        </span>
      </motion.div>

      {/* The knight "card": name + rank crest, anchored under the bar. -irm */}
      <div className="flex h-12 w-full flex-col items-center justify-start gap-0.5">
        <span className="max-w-full truncate px-1 text-center font-serif text-[11px] leading-tight text-foreground/90">
          {knight.name}
        </span>
        {/* Only reveal the rank once this knight is locked in. -irm */}
        {state === "sorted" && (
          <motion.span
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-full border border-accent/60 bg-accent/10 px-1.5 text-[10px] font-semibold text-accent"
          >
            #{rank}
          </motion.span>
        )}
      </div>
    </motion.div>
  )
}
