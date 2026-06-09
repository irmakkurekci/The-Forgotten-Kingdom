/**
 * lib/types.ts
 * ----------------------------------------------------------------------------
 * Central place for the TypeScript types used by the visualizer. -irm
 *
 * WHY a types file?
 *   Keeping shared types in one file means every component speaks the same
 *   "language". If we change the shape of a Knight, TypeScript will instantly
 *   flag every file that needs updating. That's the whole point of types:
 *   catching mistakes while you write code instead of at runtime. -irm
 */

/**
 * A single knight that competes in the ranking hall.
 * `power` is the numeric value we actually sort by — the bigger the power,
 * the higher the knight should rank. -irm
 */
export type Knight = {
  /** Stable unique id. We use this as React's `key` so animations track the
   *  SAME knight even as its position in the array changes. -irm */
  id: string
  /** Display name, e.g. "Sir Aldric". -irm */
  name: string
  /** The value being sorted (the knight's might). -irm */
  power: number
}

/**
 * Bubble sort is animated by replaying a list of pre-computed "steps".
 * Each step is a snapshot describing what the algorithm is doing at one moment
 * so the UI can highlight the right knights. -irm
 *
 * We compute ALL steps up front (see lib/bubble-sort.ts) and then play them
 * back like frames of a film. This cleanly separates the ALGORITHM from the
 * ANIMATION — a very common and beginner-friendly pattern. -irm
 */
export type SortStep = {
  /** The full array order at this moment in time. -irm */
  order: Knight[]
  /** The two indices currently being compared (or null when finished). -irm */
  comparing: [number, number] | null
  /** Indices that are now locked in their final sorted position. -irm */
  sorted: number[]
  /** Did we swap on this step? Handy for teaching/labels. -irm */
  swapped: boolean
}

/* ============================ ALGORITHM SYSTEM ============================ */

/**
 * The string id of each algorithm. Using a union type (instead of a plain
 * string) means TypeScript won't let us typo "bubbel" — it only allows these
 * exact four values. -irm
 */
export type AlgorithmId = "bubble" | "selection" | "merge" | "quick"

/**
 * The shape EVERY algorithm module must export: a function that takes the
 * starting knights and returns the full list of animation snapshots. -irm
 *
 * Because they all share this exact signature, the visualizer can swap one
 * algorithm for another without changing any other code. This is the key to
 * a "reusable sorting architecture". -irm
 */
export type StepBuilder = (input: Knight[]) => SortStep[]

/**
 * Human-facing information about an algorithm — shown in the info panel and
 * the selector. Keeping the metadata next to the code keeps everything in
 * one tidy bundle per algorithm. -irm
 */
export type AlgorithmInfo = {
  id: AlgorithmId
  /** Short title, e.g. "Bubble Sort". -irm */
  name: string
  /** Big-O time complexity, e.g. "O(n²)". -irm */
  timeComplexity: string
  /** Big-O space complexity, e.g. "O(1)". -irm */
  spaceComplexity: string
  /** A short flavorful fantasy description of the strategy. -irm */
  lore: string
  /** A plain, beginner-friendly explanation of how it actually works. -irm */
  explanation: string
}

/** An algorithm = its metadata + the function that builds its steps. -irm */
export type Algorithm = AlgorithmInfo & {
  buildSteps: StepBuilder
}
