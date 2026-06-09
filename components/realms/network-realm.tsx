"use client"

/**
 * components/realms/network-realm.tsx
 * ----------------------------------------------------------------------------
 * REALM 4 — Kingdom Network (graphs). -irm
 *
 * The player builds a network of cities and roads, picks the start city, then
 * watches a graph algorithm (BFS, DFS, or a Minimum Spanning Tree) run across
 * it. Reuses the shared RealmHeading / RealmSelect / ScholarNote building
 * blocks, exactly like every other realm. -irm
 */

import { useGraph } from "@/hooks/use-graph"
import { GRAPH_ALGORITHM_LIST } from "@/lib/graph"
import { RealmHeading } from "@/components/forgotten-kingdom/realm-heading"
import { RealmSelect } from "@/components/forgotten-kingdom/realm-select"
import { ScholarNote } from "@/components/forgotten-kingdom/scholar-note"
import { GraphCanvas } from "@/components/realms/network/graph-canvas"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { Play, Pause, FastForward, RotateCcw, Trash2, MousePointer2, MapPin, Spline } from "lucide-react"

export function NetworkRealm() {
  const {
    graph,
    tool,
    algorithm,
    algorithmId,
    startNode,
    pendingRoad,
    current,
    isPlaying,
    isComplete,
    stepIndex,
    totalSteps,
    addCity,
    clickNode,
    moveCity,
    selectTool,
    selectAlgorithm,
    toggle,
    reveal,
    resetGraph,
    clearGraph,
  } = useGraph()

  return (
    <div className="flex flex-col gap-6">
      <RealmHeading
        title="Kingdom Network"
        intro="Cities are nodes; the roads between them are edges. Build your own realm, then unleash a graph algorithm to survey it or bind every city together for the least gold."
      />

      <ScholarNote>
        A <strong>graph</strong> is just things (here, cities) and the
        connections between them (roads). It is one of the most important
        structures in all of computing — it powers maps, social networks, and{" "}
        <strong>graph databases</strong>. The numbers on each road are{" "}
        <em>weights</em> (travel cost).
      </ScholarNote>

      {/* Algorithm picker + lore/complexity card. -irm */}
      <div className="grid gap-6 md:grid-cols-[auto_1fr] md:items-start">
        <RealmSelect
          label="Graph Ritual"
          options={GRAPH_ALGORITHM_LIST.map((a) => ({
            id: a.id,
            name: a.name,
            hint: a.timeComplexity,
          }))}
          selectedId={algorithmId}
          onSelect={(id) => selectAlgorithm(id as typeof algorithmId)}
          disabled={isPlaying}
        />

        <div className="rounded-xl border border-border/60 bg-card/60 p-5 shadow-lg backdrop-blur-sm">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-serif text-xl font-bold text-primary">{algorithm.name}</h2>
            <div className="flex gap-2 font-mono text-[11px]">
              <span className="rounded border border-accent/40 bg-accent/10 px-2 py-0.5 text-accent">
                {algorithm.timeComplexity}
              </span>
              <span className="rounded border border-primary/40 bg-primary/10 px-2 py-0.5 text-primary">
                {algorithm.spaceComplexity}
              </span>
            </div>
          </div>
          <p className="mt-2 font-serif text-sm italic text-muted-foreground">{algorithm.lore}</p>
          <p className="mt-3 text-sm leading-relaxed text-foreground/90">{algorithm.explanation}</p>
        </div>
      </div>

      {/* Build tools. -irm */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Tool
        </span>
        <ToolButton
          active={tool === "forgeRoad"}
          onClick={() => selectTool("forgeRoad")}
          icon={<Spline className="h-4 w-4" />}
          label="Forge road"
        />
        <ToolButton
          active={tool === "addCity"}
          onClick={() => selectTool("addCity")}
          icon={<MapPin className="h-4 w-4" />}
          label="Add city"
        />
        <ToolButton
          active={tool === "move"}
          onClick={() => selectTool("move")}
          icon={<MousePointer2 className="h-4 w-4" />}
          label="Move / pick start"
        />
      </div>

      {/* Helpful contextual hint about the current tool. -irm */}
      <p className="-mt-2 text-center text-xs italic text-muted-foreground">
        {tool === "forgeRoad"
          ? pendingRoad !== null
            ? "Now click a second city to forge the road between them."
            : "Click two cities to connect them with a road."
          : tool === "addCity"
            ? "Click anywhere on the map to found a new city."
            : "Drag cities to reposition them, or click one to set it as the start (crowned)."}
      </p>

      <GraphCanvas
        graph={graph}
        current={current}
        tool={tool}
        startNode={startNode}
        pendingRoad={pendingRoad}
        onCanvasClick={addCity}
        onNodeClick={clickNode}
        onNodeDrag={moveCity}
      />

      {/* Live caption from the algorithm. -irm */}
      <div className="min-h-6 text-center font-serif text-sm text-accent" aria-live="polite">
        {current?.caption}
      </div>

      {/* Playback + graph controls. -irm */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button onClick={toggle} className="gap-2 font-serif" disabled={graph.nodes.length === 0}>
          {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          {isPlaying ? "Pause Ritual" : isComplete ? "Replay" : "Cast Ritual"}
        </Button>
        <Button onClick={reveal} variant="secondary" className="gap-2 font-serif" disabled={graph.nodes.length === 0}>
          <FastForward className="h-4 w-4" />
          Reveal Result
        </Button>
        <Button onClick={resetGraph} variant="outline" className="gap-2 font-serif">
          <RotateCcw className="h-4 w-4" />
          Sample Kingdom
        </Button>
        <Button onClick={clearGraph} variant="outline" className="gap-2 font-serif">
          <Trash2 className="h-4 w-4" />
          Clear All
        </Button>
      </div>

      {/* Progress + stats. -irm */}
      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-muted-foreground">
        <span>
          Cities: <strong className="text-foreground">{graph.nodes.length}</strong>
        </span>
        <span>
          Roads: <strong className="text-foreground">{graph.edges.length}</strong>
        </span>
        {totalSteps > 0 && (
          <span>
            Step: <strong className="text-accent">{Math.min(stepIndex + 1, totalSteps)}</strong> / {totalSteps}
          </span>
        )}
      </div>

      <footer className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
        <LegendDot className="bg-secondary border border-border" label="City" />
        <LegendDot className="bg-accent" label="Active / frontier" />
        <LegendDot className="bg-primary" label="Visited / in network" />
      </footer>

      <ScholarNote title="Try this experiment">
        Build a few cities with the <em>Add city</em> tool, connect them with{" "}
        <em>Forge road</em>, then run the <strong>Royal Road Network (MST)</strong>.
        Watch how it always picks the <em>cheapest</em> road that reaches a new
        city — never creating a wasteful loop. That is exactly how engineers plan
        real power grids and fiber networks.
      </ScholarNote>
    </div>
  )
}

function ToolButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean
  onClick: () => void
  icon: React.ReactNode
  label: string
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-all",
        active
          ? "border-primary bg-primary/15 text-primary shadow-[0_0_12px_oklch(0.78_0.13_82/0.3)]"
          : "border-border/60 bg-card/50 text-muted-foreground hover:border-primary/50 hover:text-foreground",
      )}
    >
      {icon}
      {label}
    </button>
  )
}

function LegendDot({ className, label }: { className: string; label: string }) {
  return (
    <span className="flex items-center gap-2">
      <span className={`h-3 w-3 rounded-full ${className}`} aria-hidden />
      {label}
    </span>
  )
}
