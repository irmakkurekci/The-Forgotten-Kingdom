"use client"

/**
 * hooks/use-sorting-visualizer.ts
 * ----------------------------------------------------------------------------
 * A custom React hook that owns ALL the state + logic for the visualizer. -irm
 *
 * WHY a custom hook?
 *   A "custom hook" is just a function whose name starts with `use` and that
 *   calls other hooks. It bundles related state and behavior so our components
 *   stay clean and declarative. The page asks "give me the data and the
 *   actions" — it doesn't care HOW the animation timer works. -irm
 *
 * NEW in the upgrade: this hook now supports SWAPPING algorithms. Because every
 * algorithm shares the same `buildSteps(input) => SortStep[]` signature, we can
 * change which one we use without touching anything else. -irm
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import type { AlgorithmId, Knight } from "@/lib/types"
import { generateKnights } from "@/lib/knights"
import { ALGORITHMS, DEFAULT_ALGORITHM } from "@/lib/algorithms"
import { DEFAULT_KNIGHT_COUNT, DEFAULT_DELAY } from "@/lib/constants"

export function useSortingVisualizer() {
  /**
   * STATE #1 — the current army of knights. -irm
   * We start EMPTY and fill it in a useEffect below. `generateKnights` uses
   * Math.random(), which differs between server and browser; generating during
   * render would cause a React "hydration mismatch". Generating after mount
   * keeps the random army purely client-side. -irm
   */
  const [knights, setKnights] = useState<Knight[]>([])

  /** STATE #2 — which animation frame we're on. -irm */
  const [stepIndex, setStepIndex] = useState(0)

  /** STATE #3 — are we currently playing? -irm */
  const [isPlaying, setIsPlaying] = useState(false)

  /** STATE #4 — playback delay between frames (ms). Smaller = faster. -irm */
  const [speed, setSpeed] = useState(DEFAULT_DELAY)

  /** STATE #5 — which algorithm is selected. -irm */
  const [algorithmId, setAlgorithmId] = useState<AlgorithmId>(DEFAULT_ALGORITHM)

  // Look up the selected algorithm object (metadata + buildSteps). -irm
  const algorithm = ALGORITHMS[algorithmId]

  /**
   * DERIVED VALUE — all animation frames for the current army + algorithm. -irm
   * `useMemo` recomputes ONLY when the army OR the algorithm changes, so we
   * don't rerun the sort on every render. Notice how swapping `algorithm`
   * automatically rebuilds the steps — that's the whole architecture paying
   * off. -irm
   */
  const steps = useMemo(
    () => algorithm.buildSteps(knights),
    [knights, algorithm],
  )

  // The frame we're showing right now. -irm
  const currentStep = steps[stepIndex]

  // Have we reached the last frame? -irm
  const isFinished = stepIndex >= steps.length - 1

  /**
   * SUMMON THE FIRST ARMY ON MOUNT. The empty dependency array means "run once,
   * in the browser, after the first render" — the safe place for randomness. -irm
   */
  useEffect(() => {
    setKnights(generateKnights(DEFAULT_KNIGHT_COUNT))
  }, [])

  /**
   * THE ANIMATION LOOP. -irm
   * A `setTimeout` advances one frame, then the effect re-runs and schedules
   * the next tick. We MUST clean up the timer or old timers stack up. -irm
   */
  useEffect(() => {
    if (!isPlaying || isFinished) return
    const timer = setTimeout(() => setStepIndex((prev) => prev + 1), speed)
    return () => clearTimeout(timer)
  }, [isPlaying, stepIndex, speed, isFinished])

  // Auto-stop at the end. -irm
  useEffect(() => {
    if (isFinished) setIsPlaying(false)
  }, [isFinished])

  // Keep the latest knight count so `generate` stays a stable function. -irm
  const countRef = useRef(DEFAULT_KNIGHT_COUNT)

  /* ----------------------------- ACTIONS ------------------------------ */
  // `useCallback` keeps these stable across renders. -irm

  /** Summon a fresh, shuffled army and rewind. -irm */
  const generate = useCallback((count?: number) => {
    if (typeof count === "number") countRef.current = count
    setIsPlaying(false)
    setStepIndex(0)
    setKnights(generateKnights(countRef.current))
  }, [])

  /** Start / resume. If finished, restart from the top. -irm */
  const play = useCallback(() => {
    setStepIndex((prev) => (prev >= steps.length - 1 ? 0 : prev))
    setIsPlaying(true)
  }, [steps.length])

  /** Pause without losing our place. -irm */
  const pause = useCallback(() => setIsPlaying(false), [])

  /** Toggle play/pause for the single button. -irm */
  const toggle = useCallback(() => {
    setIsPlaying((p) => !p)
    setStepIndex((prev) => (prev >= steps.length - 1 ? 0 : prev))
  }, [steps.length])

  /** Rewind to the first frame and stop (army stays the same). -irm */
  const reset = useCallback(() => {
    setIsPlaying(false)
    setStepIndex(0)
  }, [])

  /**
   * Switch to a different algorithm. -irm
   * We stop playback and rewind so the new ritual starts clean. The `steps`
   * memo above rebuilds automatically because `algorithm` changed. -irm
   */
  const selectAlgorithm = useCallback((id: AlgorithmId) => {
    setIsPlaying(false)
    setStepIndex(0)
    setAlgorithmId(id)
  }, [])

  // Everything the UI needs, in one tidy object. -irm
  return {
    // data for rendering
    order: currentStep?.order ?? knights,
    comparing: currentStep?.comparing ?? null,
    sorted: currentStep?.sorted ?? [],
    // algorithm info
    algorithm,
    algorithmId,
    // progress info
    stepIndex,
    totalSteps: steps.length,
    isPlaying,
    isFinished,
    speed,
    // actions
    generate,
    play,
    pause,
    toggle,
    reset,
    setSpeed,
    selectAlgorithm,
  }
}
