/**
 * lib/knights.ts
 * ----------------------------------------------------------------------------
 * Helpers for creating random knights. -irm
 *
 * WHY keep this separate from components?
 *   Pure "logic" (no JSX, no hooks) lives in /lib. This makes it easy to read,
 *   reuse, and even unit-test without rendering any UI. Components stay focused
 *   on *displaying* data, while files like this *produce* data. -irm
 */

import type { Knight } from "./types"

// A pool of medieval-sounding names. We pick from this list at random. -irm
const FIRST_TITLES = ["Sir", "Dame", "Lord", "Lady", "Ser"]
const NAMES = [
  "Aldric",
  "Brienne",
  "Cedric",
  "Rowena",
  "Gareth",
  "Isolde",
  "Tristan",
  "Morgause",
  "Percival",
  "Elowen",
  "Kael",
  "Seraphine",
  "Bedwyr",
  "Lyra",
  "Osric",
]

/**
 * Returns a random integer between min and max (inclusive). -irm
 * Math.random() gives 0..1, so we scale it to our range. -irm
 */
function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

/**
 * Generate a fresh army of knights with random power values. -irm
 *
 * @param count how many knights to create.
 * @returns a brand-new array of Knight objects.
 *
 * Notice we ALWAYS return a new array/objects. In React, creating new
 * references is how we signal "the data changed" so the UI re-renders. -irm
 */
export function generateKnights(count = 8): Knight[] {
  return Array.from({ length: count }, (_, i) => {
    const title = FIRST_TITLES[randomInt(0, FIRST_TITLES.length - 1)]
    const name = NAMES[randomInt(0, NAMES.length - 1)]
    return {
      // `crypto.randomUUID()` exists in modern browsers; we add a fallback
      // index just in case so keys are guaranteed unique. -irm
      id:
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `knight-${i}-${Date.now()}`,
      name: `${title} ${name}`,
      power: randomInt(10, 100),
    }
  })
}
