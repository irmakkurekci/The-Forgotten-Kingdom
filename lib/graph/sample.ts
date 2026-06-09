// ============================================================================
// SAMPLE KINGDOM — a hand-placed starter network of cities. -irm
// We give beginners something to play with immediately instead of an empty
// canvas. Positions are percentages so the graph scales to any canvas size.
// ============================================================================
import type { Graph } from "./types"

const CITY_NAMES = [
  "Eldoria",
  "Stormhold",
  "Ravenmoor",
  "Sunspire",
  "Frostgate",
  "Thornvale",
  "Ashford",
  "Goldhaven",
  "Mistral",
  "Duskwall",
  "Ironreach",
  "Wyndmere",
]

/** Build the default starter kingdom. -irm */
export function createSampleGraph(): Graph {
  return {
    nodes: [
      { id: 0, label: "Eldoria", x: 50, y: 18 },
      { id: 1, label: "Stormhold", x: 22, y: 38 },
      { id: 2, label: "Ravenmoor", x: 78, y: 38 },
      { id: 3, label: "Sunspire", x: 16, y: 70 },
      { id: 4, label: "Frostgate", x: 50, y: 58 },
      { id: 5, label: "Thornvale", x: 84, y: 70 },
      { id: 6, label: "Ashford", x: 38, y: 86 },
      { id: 7, label: "Goldhaven", x: 66, y: 86 },
    ],
    edges: [
      { a: 0, b: 1, weight: 4 },
      { a: 0, b: 2, weight: 3 },
      { a: 1, b: 4, weight: 5 },
      { a: 2, b: 4, weight: 2 },
      { a: 1, b: 3, weight: 6 },
      { a: 2, b: 5, weight: 7 },
      { a: 4, b: 6, weight: 4 },
      { a: 4, b: 7, weight: 3 },
      { a: 3, b: 6, weight: 5 },
      { a: 5, b: 7, weight: 6 },
      { a: 6, b: 7, weight: 2 },
    ],
  }
}

/** Pick a fresh city name not already used. -irm */
export function nextCityName(used: string[]): string {
  const free = CITY_NAMES.find((n) => !used.includes(n))
  return free ?? `Hamlet ${used.length + 1}`
}
