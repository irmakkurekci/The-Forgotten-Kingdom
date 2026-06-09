/**
 * lib/algorithms/quick.ts
 * ----------------------------------------------------------------------------
 * QUICK SORT, recorded as replayable animation steps. -irm
 *
 * Quick sort is also "divide and conquer", but instead of splitting in the
 * middle it picks a PIVOT knight and partitions everyone else into "stronger
 * than pivot" and "weaker than pivot". The pivot then lands in its final
 * resting place, and we recurse on the two sides. -irm
 *
 * We use the "Lomuto partition" scheme here because it's the easiest to read
 * and to animate for beginners. -irm
 */

import type { Algorithm, Knight, SortStep } from "@/lib/types"

function buildSteps(input: Knight[]): SortStep[] {
  const arr = [...input] // we mutate + snapshot this -irm
  const steps: SortStep[] = []
  const sortedIndices: number[] = []

  steps.push({ order: [...arr], comparing: null, sorted: [], swapped: false })

  /** Recursively quicksort the slice arr[low..high]. -irm */
  function quickSort(low: number, high: number) {
    if (low > high) return
    if (low === high) {
      // A single knight is already in its final place. -irm
      markSorted(low)
      return
    }
    const pivotIndex = partition(low, high)
    markSorted(pivotIndex) // the pivot is now permanently placed -irm
    quickSort(low, pivotIndex - 1) // sort the stronger-than-pivot side -irm
    quickSort(pivotIndex + 1, high) // sort the weaker-than-pivot side -irm
  }

  /**
   * Lomuto partition: use the LAST knight as the pivot. Walk through the
   * slice; every knight STRONGER than the pivot gets swapped to the front
   * region. Finally drop the pivot just after that region. -irm
   */
  function partition(low: number, high: number): number {
    const pivot = arr[high]
    let i = low // boundary of the "stronger than pivot" region -irm

    for (let j = low; j < high; j++) {
      // Compare candidate j against the pivot (sitting at high). -irm
      steps.push({
        order: [...arr],
        comparing: [j, high],
        sorted: [...sortedIndices],
        swapped: false,
      })

      // Strongest-first: stronger knights move toward the front. -irm
      if (arr[j].power > pivot.power) {
        ;[arr[i], arr[j]] = [arr[j], arr[i]]
        steps.push({
          order: [...arr],
          comparing: [i, j],
          sorted: [...sortedIndices],
          swapped: true,
        })
        i++
      }
    }

    // Put the pivot into its correct slot (position i). -irm
    ;[arr[i], arr[high]] = [arr[high], arr[i]]
    steps.push({
      order: [...arr],
      comparing: [i, high],
      sorted: [...sortedIndices],
      swapped: true,
    })
    return i
  }

  /** Mark an index as permanently sorted and snapshot it. -irm */
  function markSorted(index: number) {
    if (!sortedIndices.includes(index)) sortedIndices.push(index)
    steps.push({
      order: [...arr],
      comparing: null,
      sorted: [...sortedIndices],
      swapped: false,
    })
  }

  quickSort(0, arr.length - 1)

  // Final frame: make sure every index is flagged sorted. -irm
  steps.push({
    order: [...arr],
    comparing: null,
    sorted: arr.map((_, idx) => idx),
    swapped: false,
  })
  return steps
}

export const quickSort: Algorithm = {
  id: "quick",
  name: "Quick Sort",
  timeComplexity: "O(n log n)",
  spaceComplexity: "O(log n)",
  lore: "A champion pivot is chosen; all who are stronger rally to one flank, the weaker to the other.",
  explanation:
    "Pick a pivot knight, then split everyone into 'stronger' and 'weaker' groups around it. The pivot is now in its final spot. Repeat on each group. Usually the fastest in practice.",
  buildSteps,
}
