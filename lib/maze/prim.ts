// lib/maze/prim.ts
// ----------------------------------------------------------------------------
// Randomized Prim's maze generation. -irm
//
// Grow the maze like a crystal: start with one room "in" the maze, and keep a
// FRONTIER list of walls touching the maze. Repeatedly pick a RANDOM frontier
// wall; if the room on its far side isn't in the maze yet, knock the wall down
// and add that room. Because we pick uniformly at random (not depth-first),
// Prim's makes mazes with many short branches and a "bushy" texture. -irm

import type { MazeBuilder, MazeStep, MazeTile } from "./types"
import { ROOM_DIRS, roomToTile, solidGrid } from "./grid"

export const prim: MazeBuilder = (rows, cols) => {
  const grid: MazeTile[][] = solidGrid(rows, cols)
  const steps: MazeStep[] = []
  const inMaze = Array.from({ length: rows }, () => new Array<boolean>(cols).fill(false))

  const carve = (tileR: number, tileC: number) => {
    grid[tileR][tileC] = "passage"
    steps.push({ row: tileR, col: tileC, kind: "carve" })
  }

  // A frontier entry is the wall + the room it would open. -irm
  type Frontier = { r: number; c: number; wallR: number; wallC: number }
  const frontier: Frontier[] = []

  const addFrontiers = (r: number, c: number) => {
    for (const { dr, dc } of ROOM_DIRS) {
      const nr = r + dr
      const nc = c + dc
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue
      if (inMaze[nr][nc]) continue
      const wallR = roomToTile(r) + dr
      const wallC = roomToTile(c) + dc
      frontier.push({ r: nr, c: nc, wallR, wallC })
      steps.push({ row: wallR, col: wallC, kind: "frontier" })
    }
  }

  // Seed with the top-left room. -irm
  inMaze[0][0] = true
  carve(roomToTile(0), roomToTile(0))
  addFrontiers(0, 0)

  while (frontier.length > 0) {
    // Pick (and remove) a random frontier wall. -irm
    const idx = Math.floor(Math.random() * frontier.length)
    const { r, c, wallR, wallC } = frontier.splice(idx, 1)[0]
    if (inMaze[r][c]) continue

    inMaze[r][c] = true
    carve(wallR, wallC)
    carve(roomToTile(r), roomToTile(c))
    addFrontiers(r, c)
  }

  return { grid, steps, rows: grid.length, cols: grid[0].length }
}
