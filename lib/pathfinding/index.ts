// Registry for all pathfinding algorithms. -irm
import type { PathAlgorithm, PathAlgorithmId } from "./types"
import { bfs } from "./bfs"
import { dfs } from "./dfs"
import { dijkstra } from "./dijkstra"
import { astar } from "./astar"

export const PATH_ALGORITHMS: Record<PathAlgorithmId, PathAlgorithm> = {
  bfs,
  dfs,
  dijkstra,
  astar,
}

export const PATH_ALGORITHM_LIST: PathAlgorithm[] = [bfs, dfs, dijkstra, astar]

export type { PathAlgorithm, PathAlgorithmId } from "./types"
