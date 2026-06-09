"use client"

/**
 * components/realms/sorting-realm.tsx
 * ----------------------------------------------------------------------------
 * REALM 1 — Sorting Rituals. -irm
 *
 * This is the original sorting visualizer, now living inside a realm component
 * instead of directly in the page. Nothing about the visualizer changed; we
 * just wrapped it so the realm router can show/hide it. -irm
 */

import { useSortingVisualizer } from "@/hooks/use-sorting-visualizer"
import { AlgorithmSelector } from "@/components/forgotten-kingdom/algorithm-selector"
import { AlgorithmInfoPanel } from "@/components/forgotten-kingdom/algorithm-info-panel"
import { Battlefield } from "@/components/forgotten-kingdom/battlefield"
import { ControlPanel } from "@/components/forgotten-kingdom/control-panel"
import { RealmHeading } from "@/components/forgotten-kingdom/realm-heading"
import { ScholarNote } from "@/components/forgotten-kingdom/scholar-note"

export function SortingRealm() {
  const {
    order,
    comparing,
    sorted,
    algorithm,
    stepIndex,
    totalSteps,
    isPlaying,
    isFinished,
    speed,
    generate,
    toggle,
    reset,
    setSpeed,
    selectAlgorithm,
  } = useSortingVisualizer()

  return (
    <div className="flex flex-col gap-6">
      <RealmHeading
        title="Sorting Rituals"
        intro="Summon an army of knights, choose a sorting ritual, and watch ancient magic rank them from strongest to weakest."
      />

      <ScholarNote>
        A <strong>sorting algorithm</strong> arranges items into order. Here each
        knight&apos;s height is their <em>power</em>. Watch how different rituals
        reach the same ranking with very different numbers of comparisons and
        swaps — that difference is what &quot;time complexity&quot; measures.
      </ScholarNote>

      <div className="grid gap-6 md:grid-cols-[auto_1fr] md:items-start">
        <AlgorithmSelector
          selected={algorithm}
          onSelect={selectAlgorithm}
          disabled={isPlaying}
        />
        <AlgorithmInfoPanel algorithm={algorithm} />
      </div>

      <ControlPanel
        isPlaying={isPlaying}
        isFinished={isFinished}
        speed={speed}
        stepIndex={stepIndex}
        totalSteps={totalSteps}
        onGenerate={() => generate()}
        onToggle={toggle}
        onReset={reset}
        onSpeedChange={setSpeed}
      />

      <Battlefield order={order} comparing={comparing} sorted={sorted} />

      <footer className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-muted-foreground">
        <LegendDot className="bg-primary" label="Awaiting (idle)" />
        <LegendDot className="bg-destructive" label="In combat (comparing)" />
        <LegendDot className="bg-accent" label="Ranked (sorted)" />
      </footer>
    </div>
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
