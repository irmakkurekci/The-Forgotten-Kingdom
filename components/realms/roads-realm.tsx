"use client"

/**
 * components/realms/roads-realm.tsx
 * ----------------------------------------------------------------------------
 * REALM 2 — Kingdom Roads (pathfinding). -irm
 *
 * The player draws mountains on a map and watches a search algorithm find a
 * route between two castles. It reuses the SAME building blocks as the sorting
 * realm (RealmHeading, RealmSelect, ScholarNote) so everything feels unified. -irm
 */

import { usePathfinding } from "@/hooks/use-pathfinding"
import { PATH_ALGORITHM_LIST } from "@/lib/pathfinding"
import { RealmHeading } from "@/components/forgotten-kingdom/realm-heading"
import { RealmSelect } from "@/components/forgotten-kingdom/realm-select"
import { ScholarNote } from "@/components/forgotten-kingdom/scholar-note"
import { PathGrid } from "@/components/realms/roads/path-grid"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { Play, Pause, Eraser, RotateCcw, Mountain, Flag, Castle, Shuffle } from "lucide-react"

export function RoadsRealm() {
  const {
    grid,
    algorithm,
    algorithmId,
    tool,
    setTool,
    visited,
    path,
    found,
    isPlaying,
    isComplete,
    visitedCount,
    pathLength,
    paintCell,
    toggle,
    clearPath,
    resetMap,
    randomizeWalls,
    selectAlgorithm,
  } = usePathfinding()

  return (
    <div className="flex flex-col gap-6">
      <RealmHeading
        title="Kingdom Roads"
        intro="Two castles stand far apart, divided by mountains. Choose a scouting strategy and watch your scouts search the realm for the best road between them."
      />

      <ScholarNote>
        <strong>Pathfinding</strong> is how a program finds a route through a
        map. The glowing cyan tiles are places the algorithm has <em>visited</em>
        ; the gold trail is the final <em>path</em>. Notice how some strategies
        explore far more tiles than others to reach the same destination.
      </ScholarNote>

      {/* Algorithm picker + scouting info. -irm */}
      <div className="grid gap-6 md:grid-cols-[auto_1fr] md:items-start">
        <RealmSelect
          label="Scouting Strategy"
          options={PATH_ALGORITHM_LIST.map((a) => ({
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
                {algorithm.guarantee}
              </span>
            </div>
          </div>
          <p className="mt-2 font-serif text-sm italic text-muted-foreground">{algorithm.lore}</p>
          <p className="mt-3 text-sm leading-relaxed text-foreground/90">{algorithm.explanation}</p>
        </div>
      </div>

      {/* Drawing tools. -irm */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Tool
        </span>
        <ToolButton active={tool === "wall"} onClick={() => setTool("wall")} icon={<Mountain className="h-4 w-4" />} label="Mountains" />
        <ToolButton active={tool === "start"} onClick={() => setTool("start")} icon={<Castle className="h-4 w-4" />} label="Move start" />
        <ToolButton active={tool === "end"} onClick={() => setTool("end")} icon={<Flag className="h-4 w-4" />} label="Move goal" />
      </div>

      <PathGrid grid={grid} visited={visited} path={path} onPaint={paintCell} />

      {/* Playback + map controls. -irm */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button onClick={toggle} className="gap-2 font-serif">
          {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          {isPlaying ? "Halt Scouts" : isComplete ? "Scout Again" : "Send Scouts"}
        </Button>
        <Button onClick={clearPath} variant="secondary" className="gap-2 font-serif">
          <Eraser className="h-4 w-4" />
          Clear Search
        </Button>
        <Button onClick={randomizeWalls} variant="secondary" className="gap-2 font-serif">
          <Shuffle className="h-4 w-4" />
          Random Terrain
        </Button>
        <Button onClick={resetMap} variant="outline" className="gap-2 font-serif">
          <RotateCcw className="h-4 w-4" />
          Reset Map
        </Button>
      </div>

      {/* Live stats + result banner. -irm */}
      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-muted-foreground">
        <span>
          Tiles explored: <strong className="text-accent">{visitedCount}</strong>
        </span>
        {isComplete && (
          <span>
            {found ? (
              <>
                Road length: <strong className="text-primary">{pathLength}</strong> tiles
              </>
            ) : (
              <strong className="text-destructive">No road exists — the castles are walled off!</strong>
            )}
          </span>
        )}
      </div>

      <footer className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
        <LegendDot className="bg-accent" label="Start castle" />
        <LegendDot className="bg-destructive" label="Goal" />
        <LegendDot className="bg-foreground/80" label="Mountains" />
        <LegendDot className="bg-accent/30" label="Explored" />
        <LegendDot className="bg-primary" label="Final road" />
      </footer>

      <ScholarNote title="Try this experiment">
        Pick <em>Depth-First</em> and watch it wander down long corridors — it
        finds <strong>a</strong> path, but rarely the shortest. Then try{" "}
        <em>A*</em>: it heads almost straight for the goal because it uses a{" "}
        <strong>heuristic</strong> (a smart guess of remaining distance) to avoid
        exploring tiles that lead away from the target.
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
      <span className={`h-3 w-3 rounded-[3px] ${className}`} aria-hidden />
      {label}
    </span>
  )
}
