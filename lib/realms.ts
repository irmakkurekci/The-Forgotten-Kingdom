// All the realm metadata in one place. -irm
// Keeping this as plain data (not components) means the sidebar, the router,
// and any future "realm picker" can all read from the SAME source of truth. -irm
import type { LucideIcon } from "lucide-react"
import { Swords, Map, Castle, Network, Sparkles } from "lucide-react"

// A union type of the realm ids. TypeScript will reject any typo. -irm
export type RealmId = "sorting" | "roads" | "dungeon" | "network" | "advisor"

export type Realm = {
  id: RealmId
  name: string
  /** Short fantasy subtitle shown under the name in the sidebar. -irm */
  tagline: string
  /** The computer-science topic this realm teaches, in plain words. -irm */
  subject: string
  /** A one-line "quest" line shown on the home page realm cards. -irm */
  quest: string
  /** Plain-language note of what the visitor actually learns here. -irm */
  teaches: string
  icon: LucideIcon
}

export const REALMS: Realm[] = [
  {
    id: "sorting",
    name: "Sorting Rituals",
    tagline: "Rank the army by might",
    subject: "Sorting algorithms",
    quest: "Restore order to the kingdom's armies.",
    teaches: "Bubble, Selection, Merge & Quick Sort",
    icon: Swords,
  },
  {
    id: "roads",
    name: "Kingdom Roads",
    tagline: "Chart the swiftest path",
    subject: "Pathfinding & graph search",
    quest: "Discover the fastest routes across forgotten lands.",
    teaches: "BFS, DFS, Dijkstra & A* pathfinding",
    icon: Map,
  },
  {
    id: "dungeon",
    name: "Dungeon Forge",
    tagline: "Conjure forgotten labyrinths",
    subject: "Procedural maze generation",
    quest: "Generate ancient labyrinths hidden beneath the realm.",
    teaches: "Recursive backtracking & Prim's maze carving",
    icon: Castle,
  },
  {
    id: "network",
    name: "Kingdom Network",
    tagline: "Bind cities & alliances",
    subject: "Graphs & graph databases",
    quest: "Reveal alliances, trade routes, and hidden connections.",
    teaches: "Graph theory, traversals & minimum spanning trees",
    icon: Network,
  },
  {
    id: "advisor",
    name: "Royal Advisor",
    tagline: "Seek ancient counsel",
    subject: "AI (Vercel AI SDK)",
    quest: "Seek wisdom from the kingdom's mystical intelligence.",
    teaches: "AI chat, streaming & the Vercel AI SDK",
    icon: Sparkles,
  },
]

// A small helper so other code can grab one realm by id without re-implementing
// the lookup each time. -irm
export function getRealm(id: RealmId): Realm {
  return REALMS.find((r) => r.id === id) ?? REALMS[0]
}
