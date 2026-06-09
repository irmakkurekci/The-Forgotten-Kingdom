"use client"

/**
 * components/forgotten-kingdom/scholar-note.tsx
 * ----------------------------------------------------------------------------
 * An educational callout that ONLY appears when Scholar Mode is on. -irm
 *
 * This is the heart of "Scholar Mode": drop <ScholarNote> blocks anywhere you
 * want to teach something, and they automatically show/hide based on the global
 * toggle. Each realm uses several of these. -irm
 */

import { motion, AnimatePresence } from "framer-motion"
import { GraduationCap } from "lucide-react"
import type { ReactNode } from "react"
import { useKingdom } from "./kingdom-context"

export function ScholarNote({
  children,
  title = "Scholar's Note",
}: {
  children: ReactNode
  title?: string
}) {
  const { scholarMode } = useKingdom()

  return (
    <AnimatePresence initial={false}>
      {scholarMode && (
        <motion.aside
          // animate height so the layout smoothly opens/closes. -irm
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3 }}
          className="overflow-hidden"
        >
          <div className="rounded-lg border border-accent/30 bg-accent/5 p-4">
            <p className="mb-1 flex items-center gap-2 font-serif text-sm font-semibold text-accent">
              <GraduationCap className="h-4 w-4" aria-hidden />
              {title}
            </p>
            <div className="text-sm leading-relaxed text-muted-foreground [&_em]:text-foreground/90 [&_strong]:text-foreground">
              {children}
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
