"use client"

/**
 * components/realms/advisor-realm.tsx
 * ----------------------------------------------------------------------------
 * REALM 5 — The Royal Advisor (REAL AI chat). -irm
 *
 * The browser uses the `useChat` hook to stream answers from our server route at
 * /api/advisor, where a language model plays a wise medieval court advisor
 * who teaches the kingdom's algorithms. -irm
 *
 * HOW THE PIECES FIT (beginner map):
 *   advisor-realm.tsx (this file, browser)
 *        │  sends messages, renders the streaming reply
 *        ▼
 *   /api/advisor/route.ts (server)
 *        │  calls streamText() with secret credentials
 *        ▼
 *   the AI model (via Vercel AI Gateway)
 */

import { useState, useRef, useEffect } from "react"
import { motion } from "framer-motion"
import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport, type UIMessage } from "ai"
import { Sparkles, Send, Crown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { RealmHeading } from "@/components/forgotten-kingdom/realm-heading"
import { ScholarNote } from "@/components/forgotten-kingdom/scholar-note"
import { cn } from "@/lib/utils"

/* A few starter questions to invite the student in. -irm */
const SUGGESTED_QUESTIONS = [
  "Why is Quick Sort usually faster than Bubble Sort?",
  "When should I use Dijkstra instead of BFS?",
  "What makes a maze a 'perfect' maze?",
  "Explain a Minimum Spanning Tree like I'm new to this.",
]

/**
 * Pull the plain text out of a UIMessage. -irm
 * A message isn't a simple string — it's an array of "parts" (text, tool
 * calls, etc). For this chat we only care about text parts, so we filter to
 * those and join them together. -irm
 */
function getMessageText(message: UIMessage): string {
  return message.parts
    .filter((part): part is { type: "text"; text: string } => part.type === "text")
    .map((part) => part.text)
    .join("")
}

export function AdvisorRealm() {
  /*
    `useChat` is the AI SDK's React hook. It owns the message list and the
    network plumbing. We tell it WHICH server route to talk to via the
    transport. Note: in AI SDK v6 the input is NOT managed by the hook, so we
    keep our own `input` state with useState. -irm
  */
  const { messages, sendMessage, status, error } = useChat({
    transport: new DefaultChatTransport({ api: "/api/advisor" }),
  })

  const [input, setInput] = useState("")

  // The model is "thinking" while the request is submitted or streaming. -irm
  const isBusy = status === "submitted" || status === "streaming"

  /*
    Auto-scroll to the newest message. -irm
    We keep a ref pointing at an empty div at the bottom of the scroll area and
    scroll it into view whenever the messages change. -irm
  */
  const bottomRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  /* Send the typed question, then clear the box. -irm */
  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const text = input.trim()
    if (!text || isBusy) return
    sendMessage({ text })
    setInput("")
  }

  function askSuggested(question: string) {
    if (isBusy) return
    sendMessage({ text: question })
  }

  const hasMessages = messages.length > 0

  return (
    <div className="flex flex-col gap-6">
      <RealmHeading
        title="The Royal Advisor"
        intro="Deep beneath the keep, a mystical orb answers any question. Consult the Advisor on the kingdom's rituals, roads, dungeons, and networks."
      />

      <ScholarNote title="How this realm works">
        This is a <strong>real AI chatbot</strong> built with the Vercel AI SDK.
        Your question travels to a server route (<code>/api/advisor</code>) that
        calls a language model with <code>streamText</code>, then the reply
        streams back token-by-token via the <code>useChat</code> hook. The
        Advisor&apos;s personality lives in a <em>system prompt</em> on the
        server. -irm
      </ScholarNote>

      <div className="flex min-h-[520px] flex-col overflow-hidden rounded-xl border border-border bg-card/40 backdrop-blur-sm">
        {/* Chat transcript. -irm */}
        <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
          {!hasMessages && (
            <div className="flex h-full flex-col items-center justify-center gap-6 py-8 text-center">
              {/* The glowing magical orb greets the student. -irm */}
              <div className="relative flex items-center justify-center">
                <motion.div
                  animate={{ scale: [1, 1.15, 1], opacity: [0.4, 0.7, 0.4] }}
                  transition={{ duration: 4, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" }}
                  className="absolute h-40 w-40 rounded-full bg-accent/20 blur-2xl"
                />
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 5, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" }}
                  className="relative flex h-24 w-24 items-center justify-center rounded-full border border-accent/40 bg-gradient-to-b from-accent/30 to-background shadow-[0_0_40px_var(--color-accent)]"
                >
                  <Sparkles className="h-10 w-10 text-accent" aria-hidden />
                </motion.div>
              </div>
              <p className="max-w-sm text-pretty text-sm leading-relaxed text-muted-foreground">
                {"\u201CSpeak your question, scholar, and the orb shall reveal the wisdom of the algorithms.\u201D"}
              </p>
              {/* Suggested questions to get started. -irm */}
              <div className="flex flex-wrap justify-center gap-2">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => askSuggested(q)}
                    className="rounded-full border border-border bg-secondary/40 px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((message) => {
            const isAdvisor = message.role === "assistant"
            return (
              <div
                key={message.id}
                className={cn("flex gap-3", isAdvisor ? "justify-start" : "justify-end")}
              >
                {isAdvisor && (
                  <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-accent/40 bg-accent/15 text-accent">
                    <Sparkles className="h-4 w-4" aria-hidden />
                  </div>
                )}
                <div
                  className={cn(
                    "max-w-[80%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
                    isAdvisor
                      ? "rounded-tl-sm border border-border bg-card text-card-foreground"
                      : "rounded-tr-sm bg-primary text-primary-foreground",
                  )}
                >
                  {getMessageText(message)}
                </div>
                {!isAdvisor && (
                  <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-primary/40 bg-primary/15 text-primary">
                    <Crown className="h-4 w-4" aria-hidden />
                  </div>
                )}
              </div>
            )
          })}

          {/* "Thinking" indicator while we wait for the first token. -irm */}
          {status === "submitted" && (
            <div className="flex gap-3">
              <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-accent/40 bg-accent/15 text-accent">
                <Sparkles className="h-4 w-4" aria-hidden />
              </div>
              <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-sm border border-border bg-card px-4 py-3">
                {[0, 1, 2].map((i) => (
                  <motion.span
                    key={i}
                    className="h-1.5 w-1.5 rounded-full bg-accent"
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{
                      duration: 1.2,
                      repeat: Number.POSITIVE_INFINITY,
                      delay: i * 0.2,
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* If the model call fails, explain it plainly instead of going silent. -irm */}
        {error && (
          <div className="mx-4 mb-2 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            <p className="font-medium">
              The kingdom&apos;s wisdom is powered by OpenAI magic, but the Royal
              Advisor could not connect to the model.
            </p>
            <p className="mt-2 text-xs leading-relaxed text-destructive/80">
              If you downloaded this project from GitHub, ensure that:
            </p>
            <ol className="mt-1 list-decimal space-y-0.5 pl-5 text-xs leading-relaxed text-destructive/80">
              <li>
                A <code>.env.local</code> file exists
              </li>
              <li>
                <code>OPENAI_API_KEY</code> is configured
              </li>
              <li>The application has been restarted</li>
            </ol>
          </div>
        )}

        {/* Question input. -irm */}
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 border-t border-border bg-background/60 p-3"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask the Royal Advisor about any algorithm..."
            aria-label="Your question for the Royal Advisor"
            className="flex-1 rounded-lg border border-border bg-input px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary/50 focus:outline-none focus:ring-1 focus:ring-primary/40"
          />
          <Button type="submit" disabled={isBusy || !input.trim()} className="shrink-0 gap-1.5">
            <Send className="h-4 w-4" aria-hidden />
            <span className="hidden sm:inline">Send</span>
          </Button>
        </form>
      </div>
    </div>
  )
}
