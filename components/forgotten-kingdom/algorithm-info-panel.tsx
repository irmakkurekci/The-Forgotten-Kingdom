"use client"

/**
 * components/forgotten-kingdom/algorithm-info-panel.tsx
 * ----------------------------------------------------------------------------
 * The "ancient tome" that explains the currently selected algorithm. -irm
 *
 * Shows: name, time/space complexity, a fantasy lore line, and a plain
 * beginner-friendly explanation. All this data comes straight from the
 * algorithm's metadata (see lib/algorithms/*), so the panel never has to know
 * anything specific about any one algorithm. -irm
 */

import { motion } from "framer-motion"
import { Clock, Box, Sparkles, BookOpen } from "lucide-react"
import type { Algorithm } from "@/lib/types"

export function AlgorithmInfoPanel({ algorithm }: { algorithm: Algorithm }) {
  return (
    // `key` on the motion wrapper is the trick that makes the panel re-animate
    // every time you switch algorithms: changing the key tells React "this is
    // a brand-new element", so the enter animation runs again. -irm
    <motion.aside
      key={algorithm.id}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      aria-label={`About ${algorithm.name}`}
      className="rounded-xl border border-border bg-card/70 p-5 shadow-xl backdrop-blur-sm"
    >
      {/* Title + complexity badges. -irm */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-serif text-xl font-bold text-primary text-glow-gold">
          {algorithm.name}
        </h2>
        <div className="flex flex-wrap gap-2">
          <Badge icon={<Clock className="h-3 w-3" />} label="Time">
            {algorithm.timeComplexity}
          </Badge>
          <Badge icon={<Box className="h-3 w-3" />} label="Space">
            {algorithm.spaceComplexity}
          </Badge>
        </div>
      </div>

      {/* Fantasy lore. -irm */}
      <div className="mt-4 flex gap-2.5">
        <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
        <p className="text-pretty font-serif text-sm italic leading-relaxed text-foreground/90">
          {`"${algorithm.lore}"`}
        </p>
      </div>

      {/* Beginner explanation. -irm */}
      <div className="mt-3 flex gap-2.5">
        <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <p className="text-pretty text-sm leading-relaxed text-muted-foreground">
          {algorithm.explanation}
        </p>
      </div>
    </motion.aside>
  )
}

/**
 * A tiny complexity badge. Kept inline because it's only used here. -irm
 */
function Badge({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode
  label: string
  children: React.ReactNode
}) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-muted/60 px-2 py-1 font-mono text-xs">
      <span className="text-primary">{icon}</span>
      <span className="text-muted-foreground">{label}</span>
      <span className="font-semibold tabular-nums text-foreground">
        {children}
      </span>
    </span>
  )
}
