/**
 * lib/algorithms/bubble.ts
 * ----------------------------------------------------------------------------
 * BUBBLE SORT, recorded as replayable animation steps. -irm
 *
 * THE TWO-PHASE PATTERN (used by every algorithm in this folder): -irm
 *   1) Run the algorithm normally, but each time something interesting happens
 *      (a comparison, a swap, a knight locked in) push a SNAPSHOT of the whole
 *      world into a `steps` array.
 *   2) The UI later "plays" those snapshots one-by-one on a timer.
 *   Separating the ALGORITHM from the ANIMATION is what keeps this clean. -irm
 */

import type { Algorithm, Knight, SortStep } from "@/lib/types"

/**
 * How bubble sort works (beginner explanation): -irm
 *   - Walk through the list comparing each pair of neighbors.
 *   - If the left knight is WEAKER than the right, swap them so stronger
 *     knights "bubble" toward the front (we rank strongest-first).
 *   - After each full pass, the weakest remaining knight is locked at the end.
 *   - Repeat until everyone is locked. -irm
 */
function buildSteps(input: Knight[]): SortStep[] {
  // Work on a COPY so we never mutate the caller's array. Mutating shared
  // data is one of the most common beginner bugs in React. -irm
  const arr = [...input]
  const n = arr.length
  const steps: SortStep[] = []
  const sortedIndices: number[] = []

  // First frame: nothing compared yet. -irm
  steps.push({ order: [...arr], comparing: null, sorted: [], swapped: false })

  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - 1 - i; j++) {
      // Announce the comparison of neighbors j and j+1. -irm
      steps.push({
        order: [...arr],
        comparing: [j, j + 1],
        sorted: [...sortedIndices],
        swapped: false,
      })

      // Strongest-first: swap when the left one is weaker. -irm
      if (arr[j].power < arr[j + 1].power) {
        ;[arr[j], arr[j + 1]] = [arr[j + 1], arr[j]] // tidy ES6 swap -irm
        steps.push({
          order: [...arr],
          comparing: [j, j + 1],
          sorted: [...sortedIndices],
          swapped: true,
        })
      }
    }
    // The position (n-1-i) is now permanently correct. -irm
    sortedIndices.push(n - 1 - i)
  }
  if (n > 0) sortedIndices.push(0) // index 0 is sorted by elimination -irm

  // Final frame: everyone locked. -irm
  steps.push({
    order: [...arr],
    comparing: null,
    sorted: [...sortedIndices],
    swapped: false,
  })
  return steps
}

/**
 * The full algorithm bundle: metadata + the step builder. -irm
 * Exporting one object per file lets the registry collect them easily. -irm
 */
export const bubbleSort: Algorithm = {
  id: "bubble",
  name: "Bubble Sort",
  timeComplexity: "O(n²)",
  spaceComplexity: "O(1)",
  lore: "Knights repeatedly challenge nearby warriors until the army is ordered by strength.",
  explanation:
    "Compare each pair of neighbors and swap them if they're out of order. Strong knights slowly 'bubble' to the front. Simple but slow on large armies.",
  buildSteps,
}
