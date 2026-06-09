// A* (A-star) search. -irm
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

// The "heuristic": a cheap guess of how far a tile is from the goal. We use
// Manhattan distance (grid steps) because knights move on a 4-direction grid.
// A good heuristic is what makes A* smarter than Dijkstra — it nudges the
// search to head TOWARD the goal instead of spreading everywhere. -irm
function heuristic(a: Coord, b: Coord): number {
  return Math.abs(a.row - b.row) + Math.abs(a.col - b.col)
}

function run(grid: Cell[][], start: Coord, end: Coord): PathResult {
  const steps: PathStep[] = []
  const gScore = new Map<string, number>() // real cost from start -irm
  const fScore = new Map<string, number>() // gScore + heuristic guess -irm
  const cameFrom = new Map<string, Coord>()
  const visited = new Set<string>()

  gScore.set(key(start.row, start.col), 0)
  fScore.set(key(start.row, start.col), heuristic(start, end))

  const frontier: Coord[] = [start]
  let found = false

  while (frontier.length > 0) {
    // Pick the tile with the lowest fScore (best total guess). -irm
    let bestIdx = 0
    for (let i = 1; i < frontier.length; i++) {
      const a = fScore.get(key(frontier[i].row, frontier[i].col)) ?? Infinity
      const b = fScore.get(key(frontier[bestIdx].row, frontier[bestIdx].col)) ?? Infinity
      if (a < b) bestIdx = i
    }
    const current = frontier.splice(bestIdx, 1)[0]
    const ck = key(current.row, current.col)
    if (visited.has(ck)) continue
    visited.add(ck)
    steps.push({ visit: current, pathCoord: null })

    if (current.row === end.row && current.col === end.col) {
      found = true
      break
    }

    for (const next of neighbours(grid, current)) {
      const nk = key(next.row, next.col)
      const tentative = (gScore.get(ck) ?? Infinity) + 1
      if (tentative < (gScore.get(nk) ?? Infinity)) {
        cameFrom.set(nk, current)
        gScore.set(nk, tentative)
        fScore.set(nk, tentative + heuristic(next, end))
        frontier.push(next)
      }
    }
  }

  if (found) {
    for (const coord of reconstructPath(cameFrom, end)) {
      steps.push({ visit: null, pathCoord: coord })
    }
  }

  return { steps, found }
}

export const astar: PathAlgorithm = {
  id: "astar",
  name: "A* Search",
  timeComplexity: "O((V + E) log V)",
  guarantee: "Finds the shortest path, exploring far fewer tiles",
  lore: "A seasoned ranger who not only counts the road behind him but also eyes the mountains ahead, always guessing the direction of the goal.",
  explanation:
    "Like Dijkstra, but adds a heuristic that estimates the remaining distance to the goal. This pulls the search toward the destination, so it usually visits far fewer tiles while still guaranteeing the shortest path.",
  run,
}
