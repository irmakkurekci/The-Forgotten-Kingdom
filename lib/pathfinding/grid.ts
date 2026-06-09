// Types + shared logic for the Kingdom Roads (pathfinding) realm. -irm
// Fantasy mapping: each grid cell is a tile of the realm. A "wall" is an
// impassable mountain/forest, the start is your castle, the end is the
// destination castle, and a knight travels between them. -irm

export type CellType = "empty" | "wall" | "start" | "end"

export type Cell = {
  row: number
  col: number
  type: CellType
}

// A coordinate, used a LOT, so we give it a short name. -irm
export type Coord = { row: number; col: number }

/**
 * One animation frame of a pathfinding run. -irm
 * Same idea as the sorting "steps": we run the algorithm fully, recording a
 * snapshot whenever we visit a new tile, so the UI can replay it like film. -irm
 */
export type PathStep = {
  /** The tile just visited/explored this frame (null on the final path frames). */
  visit: Coord | null
  /** True once we've started drawing the final shortest path. -irm */
  pathCoord: Coord | null
}

export type PathResult = {
  /** Every exploration + path-drawing frame, in order. -irm */
  steps: PathStep[]
  /** Did we actually reach the destination castle? -irm */
  found: boolean
}

export const GRID_ROWS = 16
export const GRID_COLS = 28

// Turn a coord into a string key like "3,7" so we can store it in a Set/Map.
// JavaScript Sets compare objects by reference, so {row:1} !== {row:1}. Using
// a string key is the simple, reliable way to track "have I seen this tile?" -irm
export function key(row: number, col: number): string {
  return `${row},${col}`
}

// Build a fresh empty grid with a default start (left) and end (right). -irm
export function createGrid(): Cell[][] {
  const grid: Cell[][] = []
  for (let row = 0; row < GRID_ROWS; row++) {
    const cells: Cell[] = []
    for (let col = 0; col < GRID_COLS; col++) {
      cells.push({ row, col, type: "empty" })
    }
    grid.push(cells)
  }
  const startRow = Math.floor(GRID_ROWS / 2)
  grid[startRow][3].type = "start"
  grid[startRow][GRID_COLS - 4].type = "end"
  return grid
}

// Find the single cell of a given type (start or end). -irm
export function findCell(grid: Cell[][], type: CellType): Coord | null {
  for (const rowCells of grid) {
    for (const cell of rowCells) {
      if (cell.type === type) return { row: cell.row, col: cell.col }
    }
  }
  return null
}

// The 4 orthogonal neighbours (up/down/left/right). We keep knights on roads,
// no diagonal shortcuts. The order is fixed so DFS looks tidy. -irm
const DIRECTIONS: Coord[] = [
  { row: -1, col: 0 },
  { row: 0, col: 1 },
  { row: 1, col: 0 },
  { row: 0, col: -1 },
]

export function neighbours(grid: Cell[][], { row, col }: Coord): Coord[] {
  const result: Coord[] = []
  for (const dir of DIRECTIONS) {
    const r = row + dir.row
    const c = col + dir.col
    // Stay inside the map and never walk through mountains/forests. -irm
    if (r < 0 || r >= GRID_ROWS || c < 0 || c >= GRID_COLS) continue
    if (grid[r][c].type === "wall") continue
    result.push({ row: r, col: c })
  }
  return result
}

// Rebuild the path by walking the "came from" map backwards from end to start.
// Every search algorithm records WHO discovered each tile; reversing that chain
// gives the route. -irm
export function reconstructPath(
  cameFrom: Map<string, Coord>,
  end: Coord,
): Coord[] {
  const path: Coord[] = []
  let current: Coord | undefined = end
  while (current) {
    path.push(current)
    current = cameFrom.get(key(current.row, current.col))
  }
  return path.reverse()
}
