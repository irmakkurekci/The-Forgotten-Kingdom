"use client"

/**
 * components/forgotten-kingdom/control-panel.tsx
 * ----------------------------------------------------------------------------
 * The "royal control panel": all the buttons + the speed slider. -irm
 *
 * It is a CONTROLLED component — it doesn't manage state itself. Instead it
 * receives the current values (isPlaying, speed, progress) and callback
 * functions (onGenerate, onToggle, ...) from the parent. This "data down,
 * actions up" pattern keeps a single source of truth in the hook. -irm
 */

import { Sparkles, Play, Pause, RotateCcw, Gauge } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { FAST_DELAY, SLOW_DELAY, SPEED_STEP } from "@/lib/constants"

type ControlPanelProps = {
  isPlaying: boolean
  isFinished: boolean
  speed: number
  stepIndex: number
  totalSteps: number
  onGenerate: () => void
  onToggle: () => void
  onReset: () => void
  onSpeedChange: (speed: number) => void
}

// Slider works in "delay ms", but humans think in "speed". We invert the
// value so dragging RIGHT = faster. The range comes from lib/constants. -irm
const MIN_DELAY = FAST_DELAY // fastest
const MAX_DELAY = SLOW_DELAY // slowest

export function ControlPanel({
  isPlaying,
  isFinished,
  speed,
  stepIndex,
  totalSteps,
  onGenerate,
  onToggle,
  onReset,
  onSpeedChange,
}: ControlPanelProps) {
  // Progress as a 0–100 percentage for the little progress meter. -irm
  const progress =
    totalSteps > 1 ? Math.round((stepIndex / (totalSteps - 1)) * 100) : 0

  // Convert stored delay -> slider position (higher = faster). -irm
  const sliderValue = MAX_DELAY - speed + MIN_DELAY

  return (
    <div className="rounded-xl border border-border bg-card/70 p-4 shadow-xl backdrop-blur-sm sm:p-5">
      {/* Buttons row. flex-wrap keeps it responsive on small screens. -irm */}
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={onGenerate} className="gap-2 font-semibold">
          <Sparkles className="h-4 w-4" />
          Summon Army
        </Button>

        {/* One button that flips between Play and Pause based on state. -irm */}
        <Button
          onClick={onToggle}
          variant="secondary"
          className="gap-2 font-semibold"
        >
          {isPlaying ? (
            <>
              <Pause className="h-4 w-4" />
              Pause
            </>
          ) : (
            <>
              <Play className="h-4 w-4" />
              {isFinished ? "Replay" : "Begin Ritual"}
            </>
          )}
        </Button>

        <Button onClick={onReset} variant="outline" className="gap-2">
          <RotateCcw className="h-4 w-4" />
          Reset
        </Button>

        {/* Progress meter is pushed to the far right on wider screens. -irm */}
        <div className="ml-auto flex items-center gap-2 font-mono text-xs text-muted-foreground">
          <span className="tabular-nums">{progress}%</span>
          <div className="h-1.5 w-24 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Speed slider row. -irm */}
      <div className="mt-5 flex items-center gap-4">
        <label className="flex items-center gap-2 text-sm font-medium text-foreground/80">
          <Gauge className="h-4 w-4 text-primary" />
          Ritual Speed
        </label>
        <Slider
          value={[sliderValue]}
          min={MIN_DELAY}
          max={MAX_DELAY}
          step={SPEED_STEP}
          // Slider gives us an array (it supports multiple thumbs). We read the
          // first thumb, then invert back into a delay before saving. -irm
          onValueChange={(values) =>
            onSpeedChange(MAX_DELAY - values[0] + MIN_DELAY)
          }
          className="max-w-xs flex-1"
          aria-label="Animation speed"
        />
      </div>
    </div>
  )
}
