// Dijkstra's algorithm. -irm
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
  // `dist` = cheapest known cost to reach each tile from the start. We start
  // every tile at Infinity ("unreachable so far") except the start at 0. -irm
  const dist = new Map<string, number>()
  const cameFrom = new Map<string, Coord>()
  const visited = new Set<string>()
  dist.set(key(start.row, start.col), 0)

  // A simple "priority queue": a list we scan for the cheapest tile each loop.
  // (A real heap is faster, but for a small grid this is clear and fine.) -irm
  const frontier: Coord[] = [start]
  let found = false

  while (frontier.length > 0) {
    // Pull out the tile with the smallest distance so far. -irm
    let bestIdx = 0
    for (let i = 1; i < frontier.length; i++) {
      const a = dist.get(key(frontier[i].row, frontier[i].col)) ?? Infinity
      const b = dist.get(key(frontier[bestIdx].row, frontier[bestIdx].col)) ?? Infinity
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
      // Every road costs 1 here. The new cost is "cost to get here" + 1. -irm
      const newCost = (dist.get(ck) ?? Infinity) + 1
      if (newCost < (dist.get(nk) ?? Infinity)) {
        dist.set(nk, newCost)
        cameFrom.set(nk, current)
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

export const dijkstra: PathAlgorithm = {
  id: "dijkstra",
  name: "Dijkstra's Algorithm",
  timeComplexity: "O((V + E) log V)",
  guarantee: "Always finds the lowest-cost path",
  lore: "The royal cartographer measures the toll of every road, always extending the cheapest route first.",
  explanation:
    "Track the cheapest known cost to every tile and always expand the cheapest unvisited one next. With weighted roads it beats BFS; with equal costs it behaves like BFS but is the foundation for weighted maps.",
  run,
}
