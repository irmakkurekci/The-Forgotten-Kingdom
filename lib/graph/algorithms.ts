// ============================================================================
// GRAPH ALGORITHMS — traversals + a Minimum Spanning Tree. -irm
// ----------------------------------------------------------------------------
// Each function takes a Graph and a starting node, and RECORDS animation
// frames (GraphStep[]) the same way our other realms do: compute first,
// replay later. This keeps the math separate from the drawing. -irm
// ============================================================================
import type { Graph, GraphStep } from "./types"
import { edgeKey } from "./types"

/**
 * Build an "adjacency list": for each node id, the list of {neighbor, weight}.
 * This is the most common way to store a graph in memory because looking up
 * "who is connected to X" becomes instant. -irm
 */
function buildAdjacency(graph: Graph): Map<number, { to: number; weight: number }[]> {
  const adj = new Map<number, { to: number; weight: number }[]>()
  for (const node of graph.nodes) adj.set(node.id, [])
  for (const e of graph.edges) {
    adj.get(e.a)?.push({ to: e.b, weight: e.weight })
    adj.get(e.b)?.push({ to: e.a, weight: e.weight })
  }
  // Sort neighbors by id so the animation is deterministic and easy to follow.
  for (const list of adj.values()) list.sort((x, y) => x.to - y.to)
  return adj
}

function labelOf(graph: Graph, id: number): string {
  return graph.nodes.find((n) => n.id === id)?.label ?? `#${id}`
}

// ---------------------------------------------------------------------------
// BREADTH-FIRST SEARCH — explore the kingdom ring by ring. -irm
// Uses a QUEUE (first in, first out), so it visits all close cities before
// far ones. Great for "fewest hops" questions. -irm
// ---------------------------------------------------------------------------
export function graphBFS(graph: Graph, start: number): GraphStep[] {
  const adj = buildAdjacency(graph)
  const steps: GraphStep[] = []
  const visited = new Set<number>()
  const chosen: string[] = []
  const queue: number[] = [start]
  visited.add(start)

  steps.push({
    activeNodes: [start],
    doneNodes: [],
    chosenEdges: [],
    consideringEdge: null,
    caption: `Begin the royal survey at ${labelOf(graph, start)}.`,
  })

  while (queue.length > 0) {
    const current = queue.shift()!
    const done = [...visited].filter((v) => !queue.includes(v) && v !== current)

    for (const { to } of adj.get(current) ?? []) {
      if (!visited.has(to)) {
        visited.add(to)
        queue.push(to)
        chosen.push(edgeKey(current, to))
        steps.push({
          activeNodes: [...queue],
          doneNodes: [...done, current],
          chosenEdges: [...chosen],
          consideringEdge: edgeKey(current, to),
          caption: `Messengers ride from ${labelOf(graph, current)} to ${labelOf(graph, to)}.`,
        })
      }
    }
  }

  steps.push({
    activeNodes: [],
    doneNodes: [...visited],
    chosenEdges: [...chosen],
    consideringEdge: null,
    caption: "Every reachable city has answered the call.",
  })
  return steps
}

// ---------------------------------------------------------------------------
// DEPTH-FIRST SEARCH — march down one road as far as possible, then backtrack.
// Uses a STACK (last in, first out). Great for "is there ANY path" questions.
// ---------------------------------------------------------------------------
export function graphDFS(graph: Graph, start: number): GraphStep[] {
  const adj = buildAdjacency(graph)
  const steps: GraphStep[] = []
  const visited = new Set<number>()
  const chosen: string[] = []

  function visit(current: number, parent: number | null) {
    visited.add(current)
    if (parent !== null) chosen.push(edgeKey(parent, current))
    steps.push({
      activeNodes: [current],
      doneNodes: [...visited].filter((v) => v !== current),
      chosenEdges: [...chosen],
      consideringEdge: parent !== null ? edgeKey(parent, current) : null,
      caption: `The scout presses on to ${labelOf(graph, current)}.`,
    })
    for (const { to } of adj.get(current) ?? []) {
      if (!visited.has(to)) visit(to, current)
    }
  }

  visit(start, null)

  steps.push({
    activeNodes: [],
    doneNodes: [...visited],
    chosenEdges: [...chosen],
    consideringEdge: null,
    caption: "The scout has explored every road they could reach.",
  })
  return steps
}

// ---------------------------------------------------------------------------
// PRIM'S MINIMUM SPANNING TREE — connect every city for the LEAST total cost.
// Repeatedly add the cheapest road that reaches a NEW city. The result is the
// cheapest possible set of roads that still connects everyone. -irm
// ---------------------------------------------------------------------------
export function graphMST(graph: Graph, start: number): GraphStep[] {
  const adj = buildAdjacency(graph)
  const steps: GraphStep[] = []
  const inTree = new Set<number>([start])
  const chosen: string[] = []

  steps.push({
    activeNodes: [start],
    doneNodes: [],
    chosenEdges: [],
    consideringEdge: null,
    caption: `The royal engineers break ground at ${labelOf(graph, start)}.`,
  })

  // Keep going until every node is connected (or no more reachable edges). -irm
  while (inTree.size < graph.nodes.length) {
    // Find the cheapest edge crossing from "in the tree" to "outside". -irm
    let best: { from: number; to: number; weight: number } | null = null
    for (const node of inTree) {
      for (const { to, weight } of adj.get(node) ?? []) {
        if (!inTree.has(to) && (best === null || weight < best.weight)) {
          best = { from: node, to, weight }
        }
      }
    }
    if (!best) break // graph is split into pieces; can't reach the rest. -irm

    // Show the edge being considered before committing. -irm
    steps.push({
      activeNodes: [best.from, best.to],
      doneNodes: [...inTree],
      chosenEdges: [...chosen],
      consideringEdge: edgeKey(best.from, best.to),
      caption: `Cheapest new road: ${labelOf(graph, best.from)} ↔ ${labelOf(graph, best.to)} (cost ${best.weight}).`,
    })

    inTree.add(best.to)
    chosen.push(edgeKey(best.from, best.to))

    steps.push({
      activeNodes: [best.to],
      doneNodes: [...inTree],
      chosenEdges: [...chosen],
      consideringEdge: null,
      caption: `${labelOf(graph, best.to)} joins the kingdom's road network.`,
    })
  }

  const total = chosen.length
  steps.push({
    activeNodes: [],
    doneNodes: [...inTree],
    chosenEdges: [...chosen],
    consideringEdge: null,
    caption: `The realm is united with ${total} roads at the lowest possible cost.`,
  })
  return steps
}
