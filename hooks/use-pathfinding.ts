"use client"

/**
 * hooks/use-pathfinding.ts
 * ----------------------------------------------------------------------------
 * The brain for the Kingdom Roads realm. -irm
 *
 * It owns the grid, the drawing tool (paint walls / move castles), the chosen
 * algorithm, and the replay animation. It mirrors the sorting hook's "record
 * then replay" idea: run the algorithm once to get `steps`, then play them. -irm
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import {
  createGrid,
  findCell,
  key,
  type Cell,
  type Coord,
} from "@/lib/pathfinding/grid"
import { PATH_ALGORITHMS, type PathAlgorithmId } from "@/lib/pathfinding"

// Which "brush" the user is painting with by clicking/dragging the map. -irm
export type Tool = "wall" | "start" | "end"

export function usePathfinding() {
  const [grid, setGrid] = useState<Cell[][]>(() => createGrid())
  const [algorithmId, setAlgorithmId] = useState<PathAlgorithmId>("bfs")
  const [tool, setTool] = useState<Tool>("wall")
  const [stepIndex, setStepIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)

  const algorithm = PATH_ALGORITHMS[algorithmId]

  // Find the start + end castles in the current grid. -irm
  const start = useMemo(() => findCell(grid, "start"), [grid])
  const end = useMemo(() => findCell(grid, "end"), [grid])

  /**
   * Recompute the recorded run whenever the grid OR algorithm changes. -irm
   * If either castle is missing we just return an empty run. -irm
   */
  const result = useMemo(() => {
    if (!start || !end) return { steps: [], found: false }
    return algorithm.run(grid, start, end)
  }, [grid, algorithm, start, end])

  const isFinished = stepIndex >= result.steps.length - 1

  // Build fast lookup Sets of "what's visited / on the path" UP TO this frame,
  // so the grid can color each cell in O(1). We rebuild as stepIndex moves. -irm
  const { visited, path } = useMemo(() => {
    const visitedSet = new Set<string>()
    const pathSet = new Set<string>()
    for (let i = 0; i <= stepIndex && i < result.steps.length; i++) {
      const s = result.steps[i]
      if (s.visit) visitedSet.add(key(s.visit.row, s.visit.col))
      if (s.pathCoord) pathSet.add(key(s.pathCoord.row, s.pathCoord.col))
    }
    return { visited: visitedSet, path: pathSet }
  }, [result.steps, stepIndex])

  /* --------------------------- ANIMATION LOOP --------------------------- */
  useEffect(() => {
    if (!isPlaying || isFinished) return
    // Fixed brisk tick — pathfinding has many frames so we keep it snappy. -irm
    const timer = setTimeout(() => setStepIndex((p) => p + 1), 18)
    return () => clearTimeout(timer)
  }, [isPlaying, stepIndex, isFinished])

  useEffect(() => {
    if (isFinished) setIsPlaying(false)
  }, [isFinished])

  /* ------------------------------ ACTIONS ------------------------------- */

  // Paint a cell based on the active tool. Start/end are unique, so painting a
  // new one clears the old. We never paint over the opposite castle. -irm
  const paintCell = useCallback(
    (row: number, col: number) => {
      setIsPlaying(false)
      setStepIndex(0)
      setGrid((prev) => {
        const next = prev.map((r) => r.map((c) => ({ ...c })))
        const target = next[row][col]

        if (tool === "wall") {
          if (target.type === "start" || target.type === "end") return prev
          target.type = target.type === "wall" ? "empty" : "wall"
        } else if (tool === "start") {
          if (target.type === "end") return prev
          const old = findCell(prev, "start")
          if (old) next[old.row][old.col].type = "empty"
          target.type = "start"
        } else if (tool === "end") {
          if (target.type === "start") return prev
          const old = findCell(prev, "end")
          if (old) next[old.row][old.col].type = "empty"
          target.type = "end"
        }
        return next
      })
    },
    [tool],
  )

  const play = useCallback(() => {
    setStepIndex((p) => (p >= result.steps.length - 1 ? 0 : p))
    setIsPlaying(true)
  }, [result.steps.length])

  const toggle = useCallback(() => {
    setStepIndex((p) => (p >= result.steps.length - 1 ? 0 : p))
    setIsPlaying((p) => !p)
  }, [result.steps.length])

  // Clear only the search result (keep walls + castles). -irm
  const clearPath = useCallback(() => {
    setIsPlaying(false)
    setStepIndex(0)
  }, [])

  // Wipe everything back to a fresh map. -irm
  const resetMap = useCallback(() => {
    setIsPlaying(false)
    setStepIndex(0)
    setGrid(createGrid())
  }, [])

  // Scatter random mountains across the map for a quick new challenge. -irm
  const randomizeWalls = useCallback(() => {
    setIsPlaying(false)
    setStepIndex(0)
    setGrid((prev) =>
      prev.map((r) =>
        r.map((c) => {
          if (c.type === "start" || c.type === "end") return { ...c }
          return { ...c, type: Math.random() < 0.28 ? "wall" : "empty" }
        }),
      ),
    )
  }, [])

  const selectAlgorithm = useCallback((id: PathAlgorithmId) => {
    setIsPlaying(false)
    setStepIndex(0)
    setAlgorithmId(id)
  }, [])

  // Track how many tiles we've explored, a fun stat for Scholar Mode. -irm
  const visitedCount = visited.size
  const pathLength = result.found ? result.steps.filter((s) => s.pathCoord).length : 0

  return {
    grid,
    algorithm,
    algorithmId,
    tool,
    setTool,
    visited,
    path,
    found: result.found,
    isPlaying,
    isFinished,
    isComplete: isFinished && result.steps.length > 0,
    stepIndex,
    totalSteps: result.steps.length,
    visitedCount,
    pathLength,
    paintCell,
    play,
    toggle,
    clearPath,
    resetMap,
    randomizeWalls,
    selectAlgorithm,
  }
}
