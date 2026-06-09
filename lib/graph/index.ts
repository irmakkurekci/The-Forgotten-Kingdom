// ============================================================================
// GRAPH ALGORITHM REGISTRY — same pattern as our other realms. -irm
// One entry per algorithm: metadata + the function that builds its steps.
// Add a new algorithm by writing a builder and adding one entry here. -irm
// ============================================================================
import type { Graph, GraphStep } from "./types"
import { graphBFS, graphDFS, graphMST } from "./algorithms"

export type GraphAlgorithmId = "bfs" | "dfs" | "mst"

export type GraphAlgorithm = {
  id: GraphAlgorithmId
  name: string
  timeComplexity: string
  spaceComplexity: string
  lore: string
  explanation: string
  build: (graph: Graph, start: number) => GraphStep[]
}

export const GRAPH_ALGORITHMS: Record<GraphAlgorithmId, GraphAlgorithm> = {
  bfs: {
    id: "bfs",
    name: "Breadth-First Survey",
    timeComplexity: "O(V + E)",
    spaceComplexity: "O(V)",
    lore: "Heralds fan out from the capital, reaching every nearby city before riding further afield.",
    explanation:
      "Breadth-First Search visits cities in rings: all cities one road away, then two roads away, and so on. It uses a queue (first-in, first-out) and finds the fewest-hops route between cities.",
    build: graphBFS,
  },
  dfs: {
    id: "dfs",
    name: "Depth-First Expedition",
    timeComplexity: "O(V + E)",
    spaceComplexity: "O(V)",
    lore: "A lone scout follows each road to its very end, only doubling back when the trail runs cold.",
    explanation:
      "Depth-First Search dives down one path as far as it can before backtracking. It uses a stack (here, the call stack via recursion) and is great for asking 'is there ANY route between two cities?'",
    build: graphDFS,
  },
  mst: {
    id: "mst",
    name: "Royal Road Network (MST)",
    timeComplexity: "O(E log V)",
    spaceComplexity: "O(V)",
    lore: "The crown's engineers connect every city for the least gold, choosing the cheapest new road at each step.",
    explanation:
      "A Minimum Spanning Tree connects every city using the cheapest possible set of roads with no wasteful loops. Prim's method grows the network one city at a time, always adding the cheapest road that reaches somewhere new.",
    build: graphMST,
  },
}

export const GRAPH_ALGORITHM_LIST = Object.values(GRAPH_ALGORITHMS)
