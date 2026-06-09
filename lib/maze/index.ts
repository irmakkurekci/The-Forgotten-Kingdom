// lib/maze/index.ts
// ----------------------------------------------------------------------------
// Registry of maze-generation algorithms for the Dungeon Forge realm. -irm

import type { MazeAlgorithm, MazeAlgorithmId } from "./types"
import { backtracker } from "./backtracker"
import { prim } from "./prim"

export const MAZE_ALGORITHMS: Record<MazeAlgorithmId, MazeAlgorithm> = {
  backtracker: {
    id: "backtracker",
    name: "Recursive Backtracker",
    lore: "A lone tunneller digs ever deeper, only turning back when the rock gives no way forward.",
    explanation:
      "Carve into a random unvisited room, going as deep as possible. At a dead end, back up along your path until a room with new options appears. Repeat until every room is reached.",
    character: "Long, winding corridors with few dead-ends — a labyrinth feel.",
    run: backtracker,
  },
  prim: {
    id: "prim",
    name: "Randomized Prim's",
    lore: "The dungeon grows like creeping frost, spreading outward from a single cursed stone.",
    explanation:
      "Keep a list of walls touching the maze. Repeatedly pick one at random; if the room beyond is new, knock the wall down and add it. Growing uniformly creates a bushy maze.",
    character: "Many short branches and frequent junctions — a spongy, open feel.",
    run: prim,
  },
}

export const MAZE_ALGORITHM_LIST: MazeAlgorithm[] = [
  MAZE_ALGORITHMS.backtracker,
  MAZE_ALGORITHMS.prim,
]

export type { MazeAlgorithm, MazeAlgorithmId } from "./types"
