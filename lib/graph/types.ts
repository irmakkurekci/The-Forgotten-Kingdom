// ============================================================================
// GRAPH TYPES — the data model for the Kingdom Network realm. -irm
// ----------------------------------------------------------------------------
// A "graph" is just nodes (here: cities) connected by edges (here: roads). -irm
// This is the SAME structure that powers social networks, maps, and graph
// databases like Neo4j. We keep it tiny and explicit so beginners can read it.
// ============================================================================

/** A city in the kingdom. x/y are screen coordinates (0..100 percent). -irm */
export type GraphNode = {
  id: number
  label: string
  x: number // percent across the canvas (0-100) -irm
  y: number // percent down the canvas (0-100) -irm
}

/** A road between two cities, with a travel cost (weight). -irm */
export type GraphEdge = {
  a: number // node id -irm
  b: number // node id -irm
  weight: number
}

/** The whole network. -irm */
export type Graph = {
  nodes: GraphNode[]
  edges: GraphEdge[]
}

/**
 * One frame of a graph animation. Different algorithms highlight different
 * things, so we keep a flexible set of "highlight" collections. -irm
 */
export type GraphStep = {
  /** Node ids currently being visited / in the frontier. -irm */
  activeNodes: number[]
  /** Node ids already finalized (visited / in the tree). -irm */
  doneNodes: number[]
  /** Edges drawn as "chosen" (traversal tree or MST). Encoded "a-b". -irm */
  chosenEdges: string[]
  /** An edge currently being considered. -irm */
  consideringEdge: string | null
  /** A short human caption describing this step. -irm */
  caption: string
}

/** Helper to make a stable string key for an edge regardless of direction. -irm */
export function edgeKey(a: number, b: number): string {
  return a < b ? `${a}-${b}` : `${b}-${a}`
}
