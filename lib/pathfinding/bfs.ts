// Breadth-First Search. -irm
import {
  key,
  neighbours,
  reconstructPath,
  type Cell,
  type Coord,
  type PathResult,
  type PathStep,
} from "./grid"
import type { PathAlgorithm } from "./types"

function run(grid: Cell[][], start: Coord, end: Coord): PathResult {
  const steps: PathStep[] = []
  // A QUEUE = "first in, first out". BFS explores in rings/waves outward from
  // the start, so it always reaches the end by the SHORTEST number of steps
  // (when every road costs the same). -irm
  const queue: Coord[] = [start]
  const visited = new Set<string>([key(start.row, start.col)])
  const cameFrom = new Map<string, Coord>()
  let found = false

  while (queue.length > 0) {
    const current = queue.shift()! // take from the FRONT -irm
    steps.push({ visit: current, pathCoord: null })

    if (current.row === end.row && current.col === end.col) {
      found = true
      break
    }

    for (const next of neighbours(grid, current)) {
      const k = key(next.row, next.col)
      if (visited.has(k)) continue
      visited.add(k)
      cameFrom.set(k, current)
      queue.push(next) // add to the BACK -irm
    }
  }

  // Replay the discovered path as its own frames so it draws gold tile by tile.
  if (found) {
    for (const coord of reconstructPath(cameFrom, end)) {
      steps.push({ visit: null, pathCoord: coord })
    }
  }

  return { steps, found }
}

export const bfs: PathAlgorithm = {
  id: "bfs",
  name: "Breadth-First Search",
  timeComplexity: "O(V + E)",
  guarantee: "Always finds the shortest path (equal-cost roads)",
  lore: "Scouts fan out from the castle in ever-widening rings until they spot the destination.",
  explanation:
    "Explore tiles in waves using a queue (first-in, first-out). Because it expands evenly in every direction, the first time it touches the goal it has used the fewest possible steps.",
  run,
}
