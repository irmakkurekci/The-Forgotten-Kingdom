// Metadata shape for a pathfinding algorithm — mirrors the sorting setup so
// the UI for both realms feels the same. -irm
import type { Cell, PathResult } from "./grid"

export type PathAlgorithmId = "bfs" | "dfs" | "dijkstra" | "astar"

// Every pathfinder takes the grid + start + end and returns recorded steps. -irm
export type PathBuilder = (
  grid: Cell[][],
  start: { row: number; col: number },
  end: { row: number; col: number },
) => PathResult

export type PathAlgorithm = {
  id: PathAlgorithmId
  name: string
  timeComplexity: string
  guarantee: string // does it find the SHORTEST path? -irm
  lore: string
  explanation: string
  run: PathBuilder
}
