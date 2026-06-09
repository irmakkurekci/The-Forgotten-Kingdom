/**
 * lib/algorithms/selection.ts
 * ----------------------------------------------------------------------------
 * SELECTION SORT, recorded as replayable animation steps. -irm
 *
 * Same two-phase pattern as bubble.ts: run the algorithm, snapshot every
 * interesting moment, hand the snapshots to the UI to play back. -irm
 */

import type { Algorithm, Knight, SortStep } from "@/lib/types"

/**
 * How selection sort works (beginner explanation): -irm
 *   - Look at the unsorted region and FIND the single strongest knight.
 *   - Swap that champion into the front-most unsorted slot.
 *   - That slot is now locked. Shrink the unsorted region by one and repeat.
 *   - Fewer swaps than bubble sort, but it still compares everything. -irm
 */
function buildSteps(input: Knight[]): SortStep[] {
  const arr = [...input] // never mutate the input -irm
  const n = arr.length
  const steps: SortStep[] = []
  const sortedIndices: number[] = []

  steps.push({ order: [...arr], comparing: null, sorted: [], swapped: false })

  for (let i = 0; i < n; i++) {
    // Assume the first unsorted knight is the strongest, then try to beat it. -irm
    let best = i
    for (let j = i + 1; j < n; j++) {
      // Show the king comparing the current champion (best) with candidate j. -irm
      steps.push({
        order: [...arr],
        comparing: [best, j],
        sorted: [...sortedIndices],
        swapped: false,
      })
      // Strongest-first ranking: a bigger power becomes the new champion. -irm
      if (arr[j].power > arr[best].power) best = j
    }

    // Move the champion into position i (only if it isn't already there). -irm
    if (best !== i) {
      ;[arr[i], arr[best]] = [arr[best], arr[i]]
      steps.push({
        order: [...arr],
        comparing: [i, best],
        sorted: [...sortedIndices],
        swapped: true,
      })
    }
    // Slot i is now permanently correct. -irm
    sortedIndices.push(i)
  }

  steps.push({
    order: [...arr],
    comparing: null,
    sorted: [...sortedIndices],
    swapped: false,
  })
  return steps
}

export const selectionSort: Algorithm = {
  id: "selection",
  name: "Selection Sort",
  timeComplexity: "O(n²)",
  spaceComplexity: "O(1)",
  lore: "The king searches the battlefield for the strongest remaining knight each round.",
  explanation:
    "Scan the unsorted knights, pick the single strongest, and place them at the front. Repeat with the rest. It always does the same number of comparisons, but very few swaps.",
  buildSteps,
}
