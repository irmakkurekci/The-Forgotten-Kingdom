"use client"

/**
 * components/realms/dungeon/maze-grid.tsx
 * ----------------------------------------------------------------------------
 * Renders the dungeon being forged. Walls are solid rock, carved tiles are
 * lit corridors, and (for Prim's) frontier walls glow as "considered". -irm
 *
 * Like the roads grid, each tile is a plain CSS <div> for performance — a
 * 27x27 maze is 729 tiles and Framer-animating each one would be wasteful. -irm
 */

import { cn } from "@/lib/utils"
import { key } from "@/lib/pathfinding/grid"
import type { MazeTile } from "@/lib/maze/types"

type MazeGridProps = {
  grid: MazeTile[][]
  carved: Set<string>
  frontier: Set<string>
}

export function MazeGrid({ grid, carved, frontier }: MazeGridProps) {
  return (
    <div
      role="img"
      aria-label="A dungeon maze being carved out of solid rock."
      className="mx-auto w-full max-w-2xl overflow-hidden rounded-lg border border-border/60 bg-background p-1 shadow-inner"
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${grid[0].length}, minmax(0, 1fr))`,
        gap: "1px",
        backgroundColor: "var(--border)",
      }}
    >
      {grid.map((rowTiles, r) =>
        rowTiles.map((_, c) => {
          const k = key(r, c)
          const isCarved = carved.has(k)
          const isFrontier = frontier.has(k)
          return (
            <div
              key={k}
              className={cn(
                "aspect-square transition-colors duration-150",
                // Solid rock (uncarved wall) — dark stone. -irm
                "bg-secondary",
                // A glowing frontier wall under consideration (Prim). -irm
                isFrontier && "bg-accent/40",
                // A carved corridor — warm torchlit passage glowing gold. -irm
                isCarved && "bg-primary",
              )}
            />
          )
        }),
      )}
    </div>
  )
}
