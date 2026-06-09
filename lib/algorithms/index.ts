/**
 * lib/algorithms/index.ts
 * ----------------------------------------------------------------------------
 * The ALGORITHM REGISTRY — the single place that knows about every algorithm. -irm
 *
 * WHY a registry?
 *   Each algorithm lives in its own file and exports an `Algorithm` object
 *   (metadata + a `buildSteps` function). This file gathers them into one
 *   lookup table. The benefit: to add a 5th algorithm later, you create one
 *   new file and add one line here — NOTHING else in the app changes. That's
 *   the payoff of a "reusable architecture". -irm
 */

import type { Algorithm, AlgorithmId } from "@/lib/types"
import { bubbleSort } from "./bubble"
import { selectionSort } from "./selection"
import { mergeSort } from "./merge"
import { quickSort } from "./quick"

/**
 * A map from id -> algorithm. Looking one up is then as easy as
 * `ALGORITHMS[selectedId]`. -irm
 */
export const ALGORITHMS: Record<AlgorithmId, Algorithm> = {
  bubble: bubbleSort,
  selection: selectionSort,
  merge: mergeSort,
  quick: quickSort,
}

/**
 * An ordered list, handy for rendering the dropdown menu. Object key order
 * isn't guaranteed everywhere, so we define the display order explicitly. -irm
 */
export const ALGORITHM_LIST: Algorithm[] = [
  bubbleSort,
  selectionSort,
  mergeSort,
  quickSort,
]

/** The algorithm we start on. -irm */
export const DEFAULT_ALGORITHM: AlgorithmId = "bubble"
