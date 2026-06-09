/**
 * lib/algorithms/merge.ts
 * ----------------------------------------------------------------------------
 * MERGE SORT, recorded as replayable animation steps. -irm
 *
 * Merge sort is "divide and conquer": split the army in half over and over
 * until each group is a single knight (a group of one is already sorted!),
 * then MERGE neighbouring groups back together in the correct order. -irm
 *
 * VISUALIZING IT: the classic merge-sort uses a side buffer, which is hard to
 * watch. So during each merge we WRITE the chosen knight straight back into
 * the main array at the correct slot and snapshot it. That way the bars you
 * see always reflect the real, current order. -irm
 */

import type { Algorithm, Knight, SortStep } from "@/lib/types"

function buildSteps(input: Knight[]): SortStep[] {
  const arr = [...input] // the array we mutate + snapshot -irm
  const steps: SortStep[] = []

  steps.push({ order: [...arr], comparing: null, sorted: [], swapped: false })

  /**
   * Recursively sort the slice arr[left..right] (inclusive). -irm
   * "Recursion" = a function that calls itself on a smaller problem until it
   * hits a base case (here: a slice of length 1). -irm
   */
  function mergeSort(left: number, right: number) {
    if (left >= right) return // base case: 0 or 1 knight is already sorted -irm

    const mid = Math.floor((left + right) / 2)
    mergeSort(left, mid) // sort the left half -irm
    mergeSort(mid + 1, right) // sort the right half -irm
    merge(left, mid, right) // combine the two sorted halves -irm
  }

  /** Merge the two sorted slices arr[left..mid] and arr[mid+1..right]. -irm */
  function merge(left: number, mid: number, right: number) {
    // Copy the two halves so we can read from them while overwriting arr. -irm
    const leftHalf = arr.slice(left, mid + 1)
    const rightHalf = arr.slice(mid + 1, right + 1)

    let i = 0 // pointer into leftHalf -irm
    let j = 0 // pointer into rightHalf -irm
    let k = left // where we write back into arr -irm

    while (i < leftHalf.length && j < rightHalf.length) {
      // Compare the front knight of each half (their real positions in arr). -irm
      steps.push({
        order: [...arr],
        comparing: [left + i, mid + 1 + j],
        sorted: [],
        swapped: false,
      })

      // Strongest-first: the bigger power gets written into slot k. -irm
      if (leftHalf[i].power >= rightHalf[j].power) {
        arr[k] = leftHalf[i]
        i++
      } else {
        arr[k] = rightHalf[j]
        j++
      }
      // Snapshot the write so the bar visibly slides into place. -irm
      steps.push({ order: [...arr], comparing: [k, k], sorted: [], swapped: true })
      k++
    }

    // Drain whatever remains in either half. -irm
    while (i < leftHalf.length) {
      arr[k] = leftHalf[i]
      steps.push({ order: [...arr], comparing: [k, k], sorted: [], swapped: true })
      i++
      k++
    }
    while (j < rightHalf.length) {
      arr[k] = rightHalf[j]
      steps.push({ order: [...arr], comparing: [k, k], sorted: [], swapped: true })
      j++
      k++
    }
  }

  mergeSort(0, arr.length - 1)

  // Final frame: everything is now sorted, so mark every index. -irm
  steps.push({
    order: [...arr],
    comparing: null,
    sorted: arr.map((_, idx) => idx),
    swapped: false,
  })
  return steps
}

export const mergeSort: Algorithm = {
  id: "merge",
  name: "Merge Sort",
  timeComplexity: "O(n log n)",
  spaceComplexity: "O(n)",
  lore: "The realm is split into ever-smaller war-camps, each ranked, then fused into one mighty host.",
  explanation:
    "Split the army in half again and again until each piece is a single knight, then merge the pieces back together in order. Fast and reliable, but needs extra space for the merges.",
  buildSteps,
}
