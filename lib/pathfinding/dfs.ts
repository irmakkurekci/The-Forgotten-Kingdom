// Depth-First Search. -irm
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
  // A STACK = "last in, first out". DFS charges down ONE corridor as far as it
  // can before backtracking. It finds *a* path quickly but usually NOT the
  // shortest — great for showing the difference vs BFS. -irm
  const stack: Coord[] = [start]
  const visited = new Set<string>()
  const cameFrom = new Map<string, Coord>()
  let found = false

  while (stack.length > 0) {
    const current = stack.pop()! // take from the TOP -irm
    const k = key(current.row, current.col)
    if (visited.has(k)) continue
    visited.add(k)
    steps.push({ visit: current, pathCoord: null })

    if (current.row === end.row && current.col === end.col) {
      found = true
      break
    }

    for (const next of neighbours(grid, current)) {
      const nk = key(next.row, next.col)
      if (visited.has(nk)) continue
      if (!cameFrom.has(nk)) cameFrom.set(nk, current)
      stack.push(next)
    }
  }

  if (found) {
    for (const coord of reconstructPath(cameFrom, end)) {
      steps.push({ visit: null, pathCoord: coord })
    }
  }

  return { steps, found }
}

export const dfs: PathAlgorithm = {
  id: "dfs",
  name: "Depth-First Search",
  timeComplexity: "O(V + E)",
  guarantee: "Finds a path, but rarely the shortest",
  lore: "A lone knight plunges down the first road he finds, only turning back when he hits a dead end.",
  explanation:
    "Follow one direction as deep as possible using a stack (last-in, first-out), backtracking when stuck. Fast to find some route, but the route is often long and winding.",
  run,
}
