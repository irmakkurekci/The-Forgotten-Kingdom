"use client"

/**
 * components/forgotten-kingdom/realm-heading.tsx
 * ----------------------------------------------------------------------------
 * A reusable title block for the top of each realm. -irm
 *
 * Every realm looks consistent because they all use this same heading instead
 * of hand-writing their own. Consistency = fewer decisions + a calmer UI. -irm
 */

import { motion } from "framer-motion"

export function RealmHeading({
  title,
  intro,
}: {
  title: string
  intro: string
}) {
  return (
    <motion.header
      // A gentle fade/slide so switching realms feels alive. -irm
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="text-center"
    >
      <h1 className="text-balance font-serif text-3xl font-bold tracking-wide text-primary text-glow-gold sm:text-4xl">
        {title}
      </h1>
      <p className="mx-auto mt-2 max-w-2xl text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base">
        {intro}
      </p>
    </motion.header>
  )
}
