// lib/maze/backtracker.ts
// ----------------------------------------------------------------------------
// Recursive Backtracker (a.k.a. randomized depth-first maze). -irm
//
// Start in one room, then keep carving into a random UNVISITED neighbour,
// going as deep as possible. When you hit a dead end (no unvisited neighbours),
// back up along your path until you find a room that still has options. This
// produces long, winding corridors with lots of twists — very "dungeon". -irm

import type { MazeBuilder, MazeStep, MazeTile } from "./types"
import { ROOM_DIRS, roomToTile, shuffle, solidGrid } from "./grid"

export const backtracker: MazeBuilder = (rows, cols) => {
  const grid: MazeTile[][] = solidGrid(rows, cols)
  const steps: MazeStep[] = []
  const visited = Array.from({ length: rows }, () => new Array<boolean>(cols).fill(false))

  // Carve a tile to passage AND record the frame. -irm
  const carve = (tileR: number, tileC: number) => {
    grid[tileR][tileC] = "passage"
    steps.push({ row: tileR, col: tileC, kind: "carve" })
  }

  // Iterative DFS using an explicit stack (avoids recursion limits on big
  // mazes — same logic, just no call-stack reliance). -irm
  const stack: Array<{ r: number; c: number }> = []
  visited[0][0] = true
  carve(roomToTile(0), roomToTile(0))
  stack.push({ r: 0, c: 0 })

  while (stack.length > 0) {
    const { r, c } = stack[stack.length - 1]

    // Find unvisited room-neighbours. -irm
    const options = shuffle(ROOM_DIRS).filter(({ dr, dc }) => {
      const nr = r + dr
      const nc = c + dc
      return nr >= 0 && nr < rows && nc >= 0 && nc < cols && !visited[nr][nc]
    })

    if (options.length === 0) {
      stack.pop() // dead end — backtrack. -irm
      continue
    }

    const { dr, dc } = options[0]
    const nr = r + dr
    const nc = c + dc
    visited[nr][nc] = true
    // Carve the wall BETWEEN the two rooms, then the new room itself. -irm
    carve(roomToTile(r) + dr, roomToTile(c) + dc)
    carve(roomToTile(nr), roomToTile(nc))
    stack.push({ r: nr, c: nc })
  }

  return { grid, steps, rows: grid.length, cols: grid[0].length }
}
