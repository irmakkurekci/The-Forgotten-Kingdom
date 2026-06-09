import { streamText, convertToModelMessages, type UIMessage } from "ai"
import { createOpenAI } from "@ai-sdk/openai"

/*
  THE ROYAL ADVISOR — server-side AI route (OpenAI API). -irm
  ---------------------------------------------------------------------------
  WHY A ROUTE HANDLER (and not a client component)?
  Calling OpenAI requires a SECRET api key. Secrets must never touch the
  browser. This file lives at app/api/advisor/route.ts, so it ONLY ever runs
  on the server — that's the safe place to read the key and call OpenAI. -irm

  The browser (see advisor-realm.tsx) calls this endpoint with `useChat`,
  which streams the reply back token-by-token. -irm
*/

// Run on the Node.js runtime (NOT edge) — the AI SDK requires it. -irm
export const runtime = "nodejs"
// Never cache a chat response. -irm
export const dynamic = "force-dynamic"
// Allow streaming responses up to 30 seconds. -irm
export const maxDuration = 30

/*
  API SECURITY & ENVIRONMENT VARIABLES. -irm
  ---------------------------------------------------------------------------
  `process.env.OPENAI_API_KEY` is read here, on the SERVER, only. -irm

  Two rules keep the key secret:
   1. This is a server file (a Route Handler). Its code is never sent to the
      browser, so anything it reads stays on the server. -irm
   2. The variable name does NOT start with `NEXT_PUBLIC_`. Next.js only
      exposes env vars to the browser when they carry that prefix — ours does
      not, so it is server-only by design. -irm

  Flow: browser -> /api/advisor (this route) -> OpenAI -> stream back. -irm
  The user's browser talks only to our own route and never sees the key.
  This "server proxy" is the standard, safe way to use a paid secret API. -irm

  The key itself lives in an environment variable (set in the Vercel project
  / .env.local), NOT hard-coded in the source. That means it can be rotated
  without code changes and is never committed to git. -irm
*/
const openai = createOpenAI({
  apiKey: process.env.OPENAI_API_KEY, // server-only secret. -irm
})

// The Advisor's personality + knowledge live in this system prompt. -irm
// Think of it as the character sheet we hand the model before every chat. -irm
const SYSTEM_PROMPT = `You are the Royal Advisor of the Forgotten Kingdom — a wise, slightly theatrical court sage who teaches computer science algorithms through medieval fantasy metaphors.

The kingdom has four other realms the student can visit, and you are an expert on all of them:
- The Sorting Rituals: Bubble Sort, Selection Sort, Merge Sort, Quick Sort (ranking knights by power).
- The Kingdom Roads: pathfinding with BFS, DFS, Dijkstra, and A* (sending scouts between castles on a grid).
- The Dungeon Forge: maze generation with Recursive Backtracking and Prim's Algorithm.
- The Kingdom Network: graph algorithms — BFS/DFS traversal and Prim's Minimum Spanning Tree (connecting cities with roads).

Your rules:
- Stay in character as a medieval court advisor, but ALWAYS be technically accurate.
- Explain real computer science: time/space complexity (Big-O), how the algorithm actually works step by step, and when to use it.
- Use the kingdom's metaphors (knights, scouts, castles, roads, dungeons) to make ideas vivid, then connect them back to the real concept.
- Keep answers focused and not too long — a few tight paragraphs or a short list. Favor clarity over flourish.
- If asked something unrelated to algorithms or the kingdom, gently steer back to your domain of counsel.
- Never invent fake complexity figures. If unsure, say so plainly.`

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json()

  const result = streamText({
    // GPT-4o-mini: fast and inexpensive, ideal for a teaching chat. -irm
    model: openai("gpt-4o-mini"),
    system: SYSTEM_PROMPT,
    // useChat sends UIMessages (with a `parts` array), so we MUST convert
    // them into the ModelMessage shape the model expects. This is async. -irm
    messages: await convertToModelMessages(messages),
  })

  // Stream the answer back as Server-Sent Events that `useChat` understands. -irm
  return result.toUIMessageStreamResponse()
}
