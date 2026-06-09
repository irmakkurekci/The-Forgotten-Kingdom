"use client"

/**
 * hooks/use-maze.ts
 * ----------------------------------------------------------------------------
 * Controls the Dungeon Forge realm. -irm
 *
 * Same "record then replay" pattern as the other realms: pick an algorithm,
 * generate a full maze + the ordered carve steps, then animate those steps so
 * the player watches the dungeon being forged tile by tile. -irm
 */

import { useCallback, useEffect, useMemo, useState } from "react"
import { MAZE_ALGORITHMS, type MazeAlgorithmId } from "@/lib/maze"
import { key } from "@/lib/pathfinding/grid"
import type { MazeResult } from "@/lib/maze/types"

const ROOMS = 13 // maze is ROOMS x ROOMS rooms -> 27x27 tiles. -irm
const COLS = 13

export function useMaze() {
  const [algorithmId, setAlgorithmId] = useState<MazeAlgorithmId>("backtracker")
  // A `seed` we bump to force a brand-new maze on demand. -irm
  const [seed, setSeed] = useState(0)
  const [stepIndex, setStepIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)

  const algorithm = MAZE_ALGORITHMS[algorithmId]

  // Recompute the maze whenever the algorithm or seed changes. seed is in the
  // dep array so "Forge New Dungeon" produces a fresh random layout. -irm
  const result: MazeResult = useMemo(
    () => algorithm.run(ROOMS, COLS),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [algorithm, seed],
  )

  const isFinished = stepIndex >= result.steps.length - 1

  // Build the Sets of tiles carved / currently-frontier up to this frame. -irm
  const { carved, frontier } = useMemo(() => {
    const carvedSet = new Set<string>()
    const frontierSet = new Set<string>()
    for (let i = 0; i <= stepIndex && i < result.steps.length; i++) {
      const s = result.steps[i]
      const k = key(s.row, s.col)
      if (s.kind === "carve") {
        carvedSet.add(k)
        frontierSet.delete(k) // a carved wall is no longer a frontier. -irm
      } else {
        if (!carvedSet.has(k)) frontierSet.add(k)
      }
    }
    return { carved: carvedSet, frontier: frontierSet }
  }, [result.steps, stepIndex])

  /* --------------------------- ANIMATION LOOP --------------------------- */
  useEffect(() => {
    if (!isPlaying || isFinished) return
    const timer = setTimeout(() => setStepIndex((p) => p + 1), 12)
    return () => clearTimeout(timer)
  }, [isPlaying, stepIndex, isFinished])

  useEffect(() => {
    if (isFinished) setIsPlaying(false)
  }, [isFinished])

  /* ------------------------------ ACTIONS ------------------------------- */
  const forge = useCallback(() => {
    setSeed((s) => s + 1)
    setStepIndex(0)
    setIsPlaying(true)
  }, [])

  const toggle = useCallback(() => {
    setStepIndex((p) => (p >= result.steps.length - 1 ? 0 : p))
    setIsPlaying((p) => !p)
  }, [result.steps.length])

  const revealAll = useCallback(() => {
    setIsPlaying(false)
    setStepIndex(result.steps.length - 1)
  }, [result.steps.length])

  const selectAlgorithm = useCallback((id: MazeAlgorithmId) => {
    setIsPlaying(false)
    setStepIndex(0)
    setAlgorithmId(id)
  }, [])

  const carvedCount = carved.size

  return {
    algorithm,
    algorithmId,
    grid: result.grid,
    carved,
    frontier,
    isPlaying,
    isFinished,
    isComplete: isFinished && result.steps.length > 0,
    stepIndex,
    totalSteps: result.steps.length,
    carvedCount,
    forge,
    toggle,
    revealAll,
    selectAlgorithm,
  }
}
