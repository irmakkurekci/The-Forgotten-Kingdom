"use client"

/**
 * components/forgotten-kingdom/kingdom-header.tsx
 * ----------------------------------------------------------------------------
 * The grand title banner of the kingdom. -irm
 *
 * Pure decoration — no props, no state. It exists so the page file stays
 * readable: instead of 40 lines of header JSX inside the page, we get a single
 * <KingdomHeader /> tag. Breaking UI into named pieces is a core React idea. -irm
 */

import { motion } from "framer-motion"
import { Crown } from "lucide-react"

export function KingdomHeader() {
  return (
    <header className="relative text-center">
      {/* A crown that gently fades + floats in on first render. -irm */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mb-4 flex justify-center"
      >
        <span className="rounded-full border border-primary/40 bg-primary/10 p-3 text-primary text-glow-gold">
          <Crown className="h-7 w-7" aria-hidden />
        </span>
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className="text-balance font-serif text-4xl font-bold tracking-wide text-primary text-glow-gold sm:text-5xl md:text-6xl"
      >
        The Forgotten Kingdom
      </motion.h1>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.25 }}
        className="mx-auto mt-3 max-w-xl text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base"
      >
        {
          "In the ruins of a fallen realm, ancient magic still ranks the kingdom's knights by might. Summon an army, choose a sorting ritual, and watch it decide who stands first."
        }
      </motion.p>
    </header>
  )
}
