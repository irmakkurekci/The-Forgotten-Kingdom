"use client"

/**
 * components/realms/network/graph-canvas.tsx
 * ----------------------------------------------------------------------------
 * Draws the kingdom network as an SVG: roads (edges) as lines with cost
 * labels, and cities (nodes) as glowing circles you can click or drag. -irm
 *
 * WHY SVG? Lines between arbitrary points are exactly what SVG is built for,
 * and SVG coordinates can be percentages (a 0-100 viewBox) so the whole graph
 * scales to any container size without recalculating pixels. -irm
 */

import { useRef, useCallback } from "react"
import type { Graph } from "@/lib/graph/types"
import { edgeKey } from "@/lib/graph/types"
import type { GraphStep } from "@/lib/graph/types"
import type { GraphTool } from "@/hooks/use-graph"
import { cn } from "@/lib/utils"

type GraphCanvasProps = {
  graph: Graph
  current: GraphStep | null
  tool: GraphTool
  startNode: number
  pendingRoad: number | null
  onCanvasClick: (x: number, y: number) => void
  onNodeClick: (id: number) => void
  onNodeDrag: (id: number, x: number, y: number) => void
}

export function GraphCanvas({
  graph,
  current,
  tool,
  startNode,
  pendingRoad,
  onCanvasClick,
  onNodeClick,
  onNodeDrag,
}: GraphCanvasProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const dragId = useRef<number | null>(null)

  // Convert a pointer event into 0-100 percentage coordinates. -irm
  const toPercent = useCallback((clientX: number, clientY: number) => {
    const rect = svgRef.current?.getBoundingClientRect()
    if (!rect) return { x: 50, y: 50 }
    return {
      x: ((clientX - rect.left) / rect.width) * 100,
      y: ((clientY - rect.top) / rect.height) * 100,
    }
  }, [])

  // Clicking empty canvas in "addCity" mode drops a new city. -irm
  const handleBackgroundClick = useCallback(
    (e: React.MouseEvent) => {
      if (tool !== "addCity") return
      const { x, y } = toPercent(e.clientX, e.clientY)
      onCanvasClick(x, y)
    },
    [tool, toPercent, onCanvasClick],
  )

  // Pointer drag handlers for moving cities. -irm
  const handlePointerDown = useCallback(
    (e: React.PointerEvent, id: number) => {
      e.stopPropagation()
      if (tool === "move") {
        dragId.current = id
        ;(e.target as Element).setPointerCapture(e.pointerId)
      }
    },
    [tool],
  )

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (dragId.current === null) return
      const { x, y } = toPercent(e.clientX, e.clientY)
      onNodeDrag(dragId.current, x, y)
    },
    [toPercent, onNodeDrag],
  )

  const handlePointerUp = useCallback(() => {
    dragId.current = null
  }, [])

  const chosen = new Set(current?.chosenEdges ?? [])
  const activeNodes = new Set(current?.activeNodes ?? [])
  const doneNodes = new Set(current?.doneNodes ?? [])

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      onClick={handleBackgroundClick}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      className={cn(
        "mx-auto aspect-[4/3] w-full max-w-3xl rounded-xl border border-border/60 bg-card/40 shadow-inner backdrop-blur-sm",
        tool === "addCity" && "cursor-copy",
      )}
      role="img"
      aria-label="A network of cities connected by roads."
    >
      {/* EDGES first so they sit behind the cities. -irm */}
      {graph.edges.map((e) => {
        const na = graph.nodes.find((n) => n.id === e.a)
        const nb = graph.nodes.find((n) => n.id === e.b)
        if (!na || !nb) return null
        const k = edgeKey(e.a, e.b)
        const isChosen = chosen.has(k)
        const isConsidering = current?.consideringEdge === k
        const mx = (na.x + nb.x) / 2
        const my = (na.y + nb.y) / 2
        return (
          <g key={k}>
            <line
              x1={na.x}
              y1={na.y}
              x2={nb.x}
              y2={nb.y}
              className={cn(
                "transition-all duration-300",
                isChosen
                  ? "stroke-primary"
                  : isConsidering
                    ? "stroke-accent"
                    : "stroke-border",
              )}
              strokeWidth={isChosen || isConsidering ? 0.9 : 0.45}
              strokeLinecap="round"
            />
            {/* Cost label on a tiny plaque. -irm */}
            <circle cx={mx} cy={my} r={2.4} className="fill-background stroke-border" strokeWidth={0.2} />
            <text
              x={mx}
              y={my}
              textAnchor="middle"
              dominantBaseline="central"
              className={cn(
                "fill-muted-foreground font-mono",
                isChosen && "fill-primary",
                isConsidering && "fill-accent",
              )}
              style={{ fontSize: "2.4px" }}
            >
              {e.weight}
            </text>
          </g>
        )
      })}

      {/* NODES (cities). -irm */}
      {graph.nodes.map((n) => {
        const isActive = activeNodes.has(n.id)
        const isDone = doneNodes.has(n.id)
        const isStart = n.id === startNode
        const isPending = n.id === pendingRoad
        return (
          <g
            key={n.id}
            onPointerDown={(e) => handlePointerDown(e, n.id)}
            onClick={(e) => {
              e.stopPropagation()
              onNodeClick(n.id)
            }}
            className={cn(
              tool === "move" ? "cursor-grab active:cursor-grabbing" : "cursor-pointer",
            )}
          >
            <circle
              cx={n.x}
              cy={n.y}
              r={3.6}
              className={cn(
                "transition-all duration-300",
                isActive
                  ? "fill-accent stroke-accent"
                  : isDone
                    ? "fill-primary stroke-primary"
                    : "fill-secondary stroke-border",
                isPending && "stroke-accent",
              )}
              strokeWidth={isStart || isPending ? 0.8 : 0.4}
              style={
                isActive || isPending
                  ? { filter: "drop-shadow(0 0 2px var(--accent))" }
                  : isDone
                    ? { filter: "drop-shadow(0 0 2px var(--primary))" }
                    : undefined
              }
            />
            {/* Crown marker for the chosen start city. -irm */}
            {isStart && (
              <circle cx={n.x} cy={n.y} r={1.4} className="fill-background" />
            )}
            <text
              x={n.x}
              y={n.y - 5}
              textAnchor="middle"
              className="fill-foreground font-serif"
              style={{ fontSize: "3px" }}
            >
              {n.label}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
