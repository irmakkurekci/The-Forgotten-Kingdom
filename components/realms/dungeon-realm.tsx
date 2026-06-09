"use client"

/**
 * components/realms/dungeon-realm.tsx
 * ----------------------------------------------------------------------------
 * REALM 3 — Dungeon Forge (maze generation). -irm
 *
 * Watch two classic maze algorithms carve a dungeon out of solid rock, and
 * compare the very different textures they produce. Reuses the shared realm
 * building blocks so it matches every other realm. -irm
 */

import { useMaze } from "@/hooks/use-maze"
import { MAZE_ALGORITHM_LIST } from "@/lib/maze"
import { RealmHeading } from "@/components/forgotten-kingdom/realm-heading"
import { RealmSelect } from "@/components/forgotten-kingdom/realm-select"
import { ScholarNote } from "@/components/forgotten-kingdom/scholar-note"
import { MazeGrid } from "@/components/realms/dungeon/maze-grid"
import { Button } from "@/components/ui/button"
import { Play, Pause, Hammer, Eye } from "lucide-react"

export function DungeonRealm() {
  const {
    algorithm,
    algorithmId,
    grid,
    carved,
    frontier,
    isPlaying,
    isComplete,
    carvedCount,
    forge,
    toggle,
    revealAll,
    selectAlgorithm,
  } = useMaze()

  return (
    <div className="flex flex-col gap-6">
      <RealmHeading
        title="Dungeon Forge"
        intro="Beneath the kingdom lie endless labyrinths. Choose a forging method and watch corridors carve themselves through the living rock."
      />

      <ScholarNote>
        A <strong>maze generation</strong> algorithm decides which walls to knock
        down so that every room is reachable by exactly one route — a so-called{" "}
        <em>perfect maze</em> (no loops, no isolated rooms). Different methods
        carve the same grid into dramatically different shapes.
      </ScholarNote>

      <div className="grid gap-6 md:grid-cols-[auto_1fr] md:items-start">
        <RealmSelect
          label="Forging Method"
          options={MAZE_ALGORITHM_LIST.map((a) => ({ id: a.id, name: a.name }))}
          selectedId={algorithmId}
          onSelect={(id) => selectAlgorithm(id as typeof algorithmId)}
          disabled={isPlaying}
        />

        <div className="rounded-xl border border-border/60 bg-card/60 p-5 shadow-lg backdrop-blur-sm">
          <h2 className="font-serif text-xl font-bold text-primary">{algorithm.name}</h2>
          <p className="mt-2 font-serif text-sm italic text-muted-foreground">{algorithm.lore}</p>
          <p className="mt-3 text-sm leading-relaxed text-foreground/90">{algorithm.explanation}</p>
          <p className="mt-3 text-xs text-accent">
            <span className="font-semibold uppercase tracking-wider">Texture:</span>{" "}
            {algorithm.character}
          </p>
        </div>
      </div>

      <MazeGrid grid={grid} carved={carved} frontier={frontier} />

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button onClick={toggle} className="gap-2 font-serif">
          {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          {isPlaying ? "Pause Forge" : isComplete ? "Replay Forge" : "Begin Forging"}
        </Button>
        <Button onClick={forge} variant="secondary" className="gap-2 font-serif">
          <Hammer className="h-4 w-4" />
          Forge New Dungeon
        </Button>
        <Button onClick={revealAll} variant="outline" className="gap-2 font-serif">
          <Eye className="h-4 w-4" />
          Reveal Instantly
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-muted-foreground">
        <span>
          Corridors carved: <strong className="text-secondary-foreground">{carvedCount}</strong>
        </span>
      </div>

      <footer className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
        <LegendDot className="bg-secondary" label="Solid rock" />
        <LegendDot className="bg-primary" label="Carved corridor" />
        <LegendDot className="bg-accent/40" label="Frontier (Prim's only)" />
      </footer>

      <ScholarNote title="Spot the difference">
        Forge one maze with the <em>Recursive Backtracker</em>, then another with{" "}
        <em>Prim&apos;s</em>. The backtracker produces long snaking hallways
        (it always digs as deep as it can), while Prim&apos;s makes a bushier
        maze with many short branches (it grows evenly in all directions). Same
        grid, same goal — totally different feel.
      </ScholarNote>
    </div>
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
