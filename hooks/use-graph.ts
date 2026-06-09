"use client"

/**
 * hooks/use-graph.ts
 * ----------------------------------------------------------------------------
 * The brain for the Kingdom Network realm. -irm
 *
 * It owns the graph (cities + roads), an interaction mode (add city / forge
 * road / move), the chosen algorithm, and the replay animation. Same
 * "record then replay" idea as every other realm. -irm
 */

import { useCallback, useEffect, useMemo, useState } from "react"
import type { Graph } from "@/lib/graph/types"
import { edgeKey } from "@/lib/graph/types"
import { createSampleGraph, nextCityName } from "@/lib/graph/sample"
import { GRAPH_ALGORITHMS, type GraphAlgorithmId } from "@/lib/graph"

// What a click on the canvas does. -irm
export type GraphTool = "move" | "addCity" | "forgeRoad"

export function useGraph() {
  const [graph, setGraph] = useState<Graph>(() => createSampleGraph())
  const [tool, setTool] = useState<GraphTool>("forgeRoad")
  const [algorithmId, setAlgorithmId] = useState<GraphAlgorithmId>("mst")
  const [startNode, setStartNode] = useState<number>(0)
  const [stepIndex, setStepIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)

  // When forging a road, the first city the user clicked (waiting for second).
  const [pendingRoad, setPendingRoad] = useState<number | null>(null)

  const algorithm = GRAPH_ALGORITHMS[algorithmId]

  // Make sure the start node still exists; if not, fall back to the first. -irm
  const safeStart = useMemo(() => {
    return graph.nodes.some((n) => n.id === startNode)
      ? startNode
      : (graph.nodes[0]?.id ?? 0)
  }, [graph.nodes, startNode])

  // Record the run whenever the graph, algorithm, or start changes. -irm
  const steps = useMemo(() => {
    if (graph.nodes.length === 0) return []
    return algorithm.build(graph, safeStart)
  }, [graph, algorithm, safeStart])

  const isFinished = stepIndex >= steps.length - 1
  const current = steps[Math.min(stepIndex, steps.length - 1)] ?? null

  /* --------------------------- ANIMATION LOOP --------------------------- */
  useEffect(() => {
    if (!isPlaying || isFinished) return
    const timer = setTimeout(() => setStepIndex((p) => p + 1), 600)
    return () => clearTimeout(timer)
  }, [isPlaying, stepIndex, isFinished])

  useEffect(() => {
    if (isFinished) setIsPlaying(false)
  }, [isFinished])

  // Editing the graph cancels any running animation + clears partial state. -irm
  const resetPlayback = useCallback(() => {
    setIsPlaying(false)
    setStepIndex(0)
  }, [])

  /* ------------------------------ ACTIONS ------------------------------- */

  // Add a city at a clicked position (percentages). -irm
  const addCity = useCallback(
    (x: number, y: number) => {
      resetPlayback()
      setGraph((prev) => {
        const id = prev.nodes.reduce((m, n) => Math.max(m, n.id), -1) + 1
        const label = nextCityName(prev.nodes.map((n) => n.label))
        return { ...prev, nodes: [...prev.nodes, { id, label, x, y }] }
      })
    },
    [resetPlayback],
  )

  // Handle clicking a city — behavior depends on the active tool. -irm
  const clickNode = useCallback(
    (id: number) => {
      if (tool === "forgeRoad") {
        if (pendingRoad === null) {
          setPendingRoad(id)
        } else if (pendingRoad === id) {
          setPendingRoad(null) // clicked same city — cancel. -irm
        } else {
          // Forge a road with a random-ish cost. -irm
          const a = pendingRoad
          const b = id
          resetPlayback()
          setGraph((prev) => {
            const exists = prev.edges.some(
              (e) => edgeKey(e.a, e.b) === edgeKey(a, b),
            )
            if (exists) return prev
            const weight = Math.floor(Math.random() * 8) + 2
            return { ...prev, edges: [...prev.edges, { a, b, weight }] }
          })
          setPendingRoad(null)
        }
      } else if (tool === "move") {
        // In move mode a click just selects the start node for traversals. -irm
        setStartNode(id)
        resetPlayback()
      }
    },
    [tool, pendingRoad, resetPlayback],
  )

  // Drag a city to a new position. -irm
  const moveCity = useCallback((id: number, x: number, y: number) => {
    setGraph((prev) => ({
      ...prev,
      nodes: prev.nodes.map((n) =>
        n.id === id ? { ...n, x: clamp(x), y: clamp(y) } : n,
      ),
    }))
  }, [])

  const selectTool = useCallback(
    (t: GraphTool) => {
      setTool(t)
      setPendingRoad(null)
    },
    [],
  )

  const selectAlgorithm = useCallback(
    (id: GraphAlgorithmId) => {
      resetPlayback()
      setAlgorithmId(id)
    },
    [resetPlayback],
  )

  const toggle = useCallback(() => {
    setStepIndex((p) => (p >= steps.length - 1 ? 0 : p))
    setIsPlaying((p) => !p)
  }, [steps.length])

  const reveal = useCallback(() => {
    setIsPlaying(false)
    setStepIndex(steps.length - 1)
  }, [steps.length])

  const resetGraph = useCallback(() => {
    resetPlayback()
    setPendingRoad(null)
    setStartNode(0)
    setGraph(createSampleGraph())
  }, [resetPlayback])

  const clearGraph = useCallback(() => {
    resetPlayback()
    setPendingRoad(null)
    setGraph({ nodes: [], edges: [] })
  }, [resetPlayback])

  return {
    graph,
    tool,
    algorithm,
    algorithmId,
    startNode: safeStart,
    pendingRoad,
    current,
    isPlaying,
    isFinished,
    isComplete: isFinished && steps.length > 0,
    stepIndex,
    totalSteps: steps.length,
    addCity,
    clickNode,
    moveCity,
    selectTool,
    selectAlgorithm,
    toggle,
    reveal,
    resetGraph,
    clearGraph,
  }
}

// Keep a coordinate inside the 4..96 percent range so cities never clip. -irm
function clamp(v: number): number {
  return Math.max(4, Math.min(96, v))
}
