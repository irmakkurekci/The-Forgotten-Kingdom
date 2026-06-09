"use client"

/**
 * components/realms/roads/path-grid.tsx
 * ----------------------------------------------------------------------------
 * The interactive realm map. Draws the grid of tiles and lets the player paint
 * mountains / move castles by clicking and dragging. -irm
 *
 * Performance note: this grid can be 16x28 = 448 cells. We DON'T use Framer
 * Motion per cell (that would be 448 animated nodes). Instead each tile is a
 * plain <div> with CSS transitions on background-color, which is cheap. -irm
 */

import { useCallback, useRef } from "react"
import { cn } from "@/lib/utils"
import { key, type Cell } from "@/lib/pathfinding/grid"

type PathGridProps = {
  grid: Cell[][]
  visited: Set<string>
  path: Set<string>
  onPaint: (row: number, col: number) => void
}

export function PathGrid({ grid, visited, path, onPaint }: PathGridProps) {
  // We only paint while the mouse button is held down (click-drag to draw). -irm
  const isDrawing = useRef(false)

  const handleDown = useCallback(
    (row: number, col: number) => {
      isDrawing.current = true
      onPaint(row, col)
    },
    [onPaint],
  )

  const handleEnter = useCallback(
    (row: number, col: number) => {
      if (isDrawing.current) onPaint(row, col)
    },
    [onPaint],
  )

  const stopDrawing = useCallback(() => {
    isDrawing.current = false
  }, [])

  return (
    <div
      role="grid"
      aria-label="Kingdom map. Click and drag to draw mountains or move castles."
      onMouseUp={stopDrawing}
      onMouseLeave={stopDrawing}
      className="grid w-full select-none overflow-hidden rounded-lg border border-border/60 bg-card/40 p-1.5 shadow-inner"
      style={{
        gridTemplateColumns: `repeat(${grid[0].length}, minmax(0, 1fr))`,
        gap: "2px",
      }}
    >
      {grid.map((rowCells) =>
        rowCells.map((cell) => {
          const k = key(cell.row, cell.col)
          const isPath = path.has(k)
          const isVisited = visited.has(k)
          return (
            <button
              key={k}
              role="gridcell"
              aria-label={`Tile ${cell.row}, ${cell.col}: ${cell.type}`}
              tabIndex={-1}
              onMouseDown={() => handleDown(cell.row, cell.col)}
              onMouseEnter={() => handleEnter(cell.row, cell.col)}
              className={cn(
                "aspect-square rounded-[3px] transition-colors duration-150",
                // Base empty tile — faint stone. -irm
                "bg-secondary/40 hover:bg-secondary",
                // Search wash (cyan rune magic) sits under the path. -irm
                isVisited && "bg-accent/30",
                // Final route glows gold. -irm
                isPath && "bg-primary shadow-[0_0_8px_var(--color-primary)]",
                // Mountains / forests. -irm
                cell.type === "wall" &&
                  "bg-foreground/80 hover:bg-foreground/80",
                // The two castles. -irm
                cell.type === "start" &&
                  "bg-accent shadow-[0_0_10px_var(--color-accent)]",
                cell.type === "end" &&
                  "bg-destructive shadow-[0_0_10px_var(--color-destructive)]",
              )}
            />
          )
        }),
      )}
    </div>
  )
}
