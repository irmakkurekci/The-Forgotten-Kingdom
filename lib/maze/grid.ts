// lib/maze/grid.ts
// ----------------------------------------------------------------------------
// Shared helpers for maze generation. -irm
//
// The "tile grid" is sized (2*rows+1) x (2*cols+1). Rooms live at ODD tile
// coordinates; the tile BETWEEN two rooms is the wall we knock down to connect
// them. This is the standard, reliable way to build perfect mazes. -irm

import type { MazeTile } from "./types"

// Convert a room coordinate (r,c in 0..rows-1) to its tile coordinate. -irm
export function roomToTile(r: number): number {
  return r * 2 + 1
}

// Build a solid tile grid (everything is wall to begin with). -irm
export function solidGrid(rows: number, cols: number): MazeTile[][] {
  const tileRows = rows * 2 + 1
  const tileCols = cols * 2 + 1
  const grid: MazeTile[][] = []
  for (let r = 0; r < tileRows; r++) {
    grid.push(new Array<MazeTile>(tileCols).fill("wall"))
  }
  return grid
}

// The 4 room-neighbours (two tiles away, since rooms are spaced out). -irm
export const ROOM_DIRS = [
  { dr: -1, dc: 0 },
  { dr: 1, dc: 0 },
  { dr: 0, dc: -1 },
  { dr: 0, dc: 1 },
]

// Fisher–Yates shuffle so generation order is random each time. -irm
export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
