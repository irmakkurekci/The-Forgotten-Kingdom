"use client"

/**
 * components/forgotten-kingdom/algorithm-selector.tsx
 * ----------------------------------------------------------------------------
 * A custom "royal selection menu" for choosing the sorting ritual. -irm
 *
 * WHY custom instead of a <select>?
 *   A native dropdown can't be styled into glowing medieval scrollwork. So we
 *   build our own with a button + an animated list. It's a great exercise in
 *   the most common interactive-component pattern: open/close state, clicking
 *   outside to close, and keyboard accessibility. -irm
 *
 * It is CONTROLLED: the parent owns which algorithm is selected and passes a
 * callback to change it. This component only owns its own open/closed UI. -irm
 */

import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { ChevronDown, ScrollText, Check } from "lucide-react"
import { cn } from "@/lib/utils"
import { ALGORITHM_LIST } from "@/lib/algorithms"
import type { Algorithm, AlgorithmId } from "@/lib/types"

type AlgorithmSelectorProps = {
  /** Currently selected algorithm. -irm */
  selected: Algorithm
  /** Called when the user picks a different algorithm. -irm */
  onSelect: (id: AlgorithmId) => void
  /** Disabled while the ritual is actively playing. -irm */
  disabled?: boolean
}

export function AlgorithmSelector({
  selected,
  onSelect,
  disabled,
}: AlgorithmSelectorProps) {
  // Local UI state: is the menu open? Nothing else lives here. -irm
  const [open, setOpen] = useState(false)
  // A ref to the wrapper so we can detect "clicked outside" to close. -irm
  const ref = useRef<HTMLDivElement>(null)

  /**
   * Close the menu when the user clicks anywhere outside of it. -irm
   * We attach a document listener while open, and clean it up when closed —
   * forgetting the cleanup is a classic memory-leak bug. -irm
   */
  useEffect(() => {
    if (!open) return
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClick)
    return () => document.removeEventListener("mousedown", handleClick)
  }, [open])

  return (
    <div ref={ref} className="relative w-full sm:w-72">
      <label className="mb-1.5 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
        <ScrollText className="h-3.5 w-3.5 text-primary" />
        Choose Your Ritual
      </label>

      {/* The trigger button. -irm */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={cn(
          "flex w-full items-center justify-between gap-2 rounded-lg border border-primary/40 bg-card/80 px-4 py-2.5 text-left font-serif text-base font-semibold text-primary shadow-lg backdrop-blur-sm transition-all",
          "hover:border-primary hover:bg-card hover:shadow-[0_0_18px_oklch(0.78_0.13_82/0.35)]",
          "focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          disabled && "cursor-not-allowed opacity-50",
        )}
      >
        <span className="truncate">{selected.name}</span>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 transition-transform duration-300",
            open && "rotate-180",
          )}
        />
      </button>

      {/* The animated menu. AnimatePresence lets it animate in AND out. -irm */}
      <AnimatePresence>
        {open && (
          <motion.ul
            // A subtle scroll-unfurling motion fits the parchment theme. -irm
            initial={{ opacity: 0, y: -8, scaleY: 0.92 }}
            animate={{ opacity: 1, y: 0, scaleY: 1 }}
            exit={{ opacity: 0, y: -8, scaleY: 0.92 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            style={{ transformOrigin: "top" }}
            role="listbox"
            className="absolute z-30 mt-2 w-full overflow-hidden rounded-lg border border-primary/40 bg-popover/95 p-1 shadow-2xl backdrop-blur-md"
          >
            {ALGORITHM_LIST.map((algo) => {
              const isActive = algo.id === selected.id
              return (
                <li key={algo.id} role="option" aria-selected={isActive}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelect(algo.id)
                      setOpen(false)
                    }}
                    className={cn(
                      "group flex w-full items-center justify-between gap-2 rounded-md px-3 py-2 text-left transition-colors",
                      // The magical glow on hover. -irm
                      "hover:bg-primary/15 hover:text-primary",
                      isActive && "bg-primary/10",
                    )}
                  >
                    <span className="flex flex-col">
                      <span className="font-serif text-sm font-semibold text-foreground group-hover:text-primary">
                        {algo.name}
                      </span>
                      <span className="font-mono text-[10px] text-muted-foreground">
                        {algo.timeComplexity}
                      </span>
                    </span>
                    {isActive && <Check className="h-4 w-4 text-accent" />}
                  </button>
                </li>
              )
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}
