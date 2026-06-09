// lib/maze/types.ts
// ----------------------------------------------------------------------------
// Types for the Dungeon Forge realm (maze generation). -irm
//
// We represent a maze as a full grid of cells where every cell is either a
// WALL (solid rock) or a PASSAGE (carved corridor). We use the classic
// "grid of cells with walls between them" trick: the maze has `rows` x `cols`
// ROOMS, but we store it as a (2*rows+1) x (2*cols+1) tile grid. Odd-indexed
// tiles are rooms; even-indexed tiles are the walls between them. Carving a
// passage means flipping a wall tile to a passage. -irm

export type MazeTile = "wall" | "passage"

export type MazeAlgorithmId = "backtracker" | "prim"

// One recorded frame of generation: the tile we just carved this step.
// (Same "record then replay" idea used across every realm.) -irm
export type MazeStep = {
  row: number
  col: number
  /** "frontier" = a candidate wall being considered (Prim only). -irm */
  kind: "carve" | "frontier"
}

export type MazeResult = {
  /** Final solved tile grid (all carving applied). -irm */
  grid: MazeTile[][]
  /** Ordered carve/frontier frames for the replay animation. -irm */
  steps: MazeStep[]
  rows: number
  cols: number
}

export type MazeBuilder = (rooms: number, cols: number) => MazeResult

export type MazeAlgorithm = {
  id: MazeAlgorithmId
  name: string
  lore: string
  explanation: string
  character: string // the "texture" of mazes it makes -irm
  run: MazeBuilder
}
