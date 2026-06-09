"use client"

/**
 * components/forgotten-kingdom/realm-select.tsx
 * ----------------------------------------------------------------------------
 * A GENERIC version of the royal dropdown. -irm
 *
 * The sorting realm has its own selector; rather than copy-paste it for every
 * realm, this one takes a plain list of options. Reusing one well-made
 * component everywhere is the DRY principle ("Don't Repeat Yourself"). -irm
 */

import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { ChevronDown, ScrollText, Check } from "lucide-react"
import { cn } from "@/lib/utils"

export type SelectOption = {
  id: string
  name: string
  /** Optional small mono caption (e.g. complexity). -irm */
  hint?: string
}

export function RealmSelect({
  label,
  options,
  selectedId,
  onSelect,
  disabled,
}: {
  label: string
  options: SelectOption[]
  selectedId: string
  onSelect: (id: string) => void
  disabled?: boolean
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const selected = options.find((o) => o.id === selectedId) ?? options[0]

  // Close when clicking outside (with cleanup). -irm
  useEffect(() => {
    if (!open) return
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", handleClick)
    return () => document.removeEventListener("mousedown", handleClick)
  }, [open])

  return (
    <div ref={ref} className="relative w-full sm:w-72">
      <label className="mb-1.5 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
        <ScrollText className="h-3.5 w-3.5 text-primary" />
        {label}
      </label>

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
        <span className="truncate">{selected?.name}</span>
        <ChevronDown
          className={cn("h-4 w-4 shrink-0 transition-transform duration-300", open && "rotate-180")}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            initial={{ opacity: 0, y: -8, scaleY: 0.92 }}
            animate={{ opacity: 1, y: 0, scaleY: 1 }}
            exit={{ opacity: 0, y: -8, scaleY: 0.92 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            style={{ transformOrigin: "top" }}
            role="listbox"
            className="absolute z-30 mt-2 w-full overflow-hidden rounded-lg border border-primary/40 bg-popover/95 p-1 shadow-2xl backdrop-blur-md"
          >
            {options.map((opt) => {
              const isActive = opt.id === selectedId
              return (
                <li key={opt.id} role="option" aria-selected={isActive}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelect(opt.id)
                      setOpen(false)
                    }}
                    className={cn(
                      "group flex w-full items-center justify-between gap-2 rounded-md px-3 py-2 text-left transition-colors hover:bg-primary/15 hover:text-primary",
                      isActive && "bg-primary/10",
                    )}
                  >
                    <span className="flex flex-col">
                      <span className="font-serif text-sm font-semibold text-foreground group-hover:text-primary">
                        {opt.name}
                      </span>
                      {opt.hint && (
                        <span className="font-mono text-[10px] text-muted-foreground">
                          {opt.hint}
                        </span>
                      )}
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
