# The Forgotten Kingdom — Full Educational Walkthrough

> A friendly, beginner-first explanation of every part of this project.
> Read it top-to-bottom like a short lesson. Every important idea has its own
> titled section. -irm

---

## 1. What Are We Building?

"The Forgotten Kingdom" is a **sorting visualizer** dressed up as a dark-fantasy
medieval kingdom. We generate a random army of knights, each with a `power`
value, and then animate a sorting algorithm that ranks them from strongest to
weakest. You can **choose between four algorithms** (Bubble, Selection, Merge,
Quick Sort), summon a new army, play/pause the ritual, reset it, and change the
speed. An immersive animated world (ruined castle, fog, embers, torches, glowing
runes) sits behind it all.

The real learning goal is to understand how to build an **animated, stateful
React feature** cleanly — separating *logic* from *visuals*.

---

## 2. The Folder Structure (and Why It Looks Like This)

```
app/
  layout.tsx        # Fonts, theme, page metadata (the HTML shell)
  page.tsx          # The home route — assembles the feature
  globals.css       # Theme colors + custom magical CSS effects & @keyframes

lib/                # Pure logic. No React, no JSX. Easy to read & reuse.
  types.ts          # Shared types (Knight, SortStep, Algorithm, ...)
  constants.ts      # Named "magic numbers" (counts, speeds) in ONE place
  knights.ts        # Random knight generator
  algorithms/       # One file per algorithm — the reusable sort architecture
    index.ts        #   The REGISTRY: gathers all algorithms into one lookup
    bubble.ts       #   Bubble sort   (metadata + buildSteps)
    selection.ts    #   Selection sort
    merge.ts        #   Merge sort
    quick.ts        #   Quick sort

hooks/
  use-sorting-visualizer.ts  # The "brain": all state + the animation loop

components/forgotten-kingdom/
  world-background.tsx     # The immersive animated dark-fantasy world
  kingdom-header.tsx       # The big animated title
  algorithm-selector.tsx   # The royal dropdown to choose an algorithm
  algorithm-info-panel.tsx # The "tome": complexity + lore + explanation
  control-panel.tsx        # Buttons + speed slider
  battlefield.tsx          # The arena that lays out all knights
  knight-bar.tsx           # ONE knight, drawn as a glowing bar/card
```

**Why split it this way?**

- `lib/` holds **pure functions** — they take input and return output with no
  side effects. They're the easiest code to trust and test.
- `lib/algorithms/` gives **each algorithm its own file**. Every file exports
  the same `Algorithm` shape (metadata + a `buildSteps` function), so they're
  interchangeable. To add a 5th algorithm you write one new file and add one
  line to the registry — nothing else changes. This is what "reusable
  architecture" means.
- `hooks/` holds the **stateful brain**. It decides *what* the data is.
- `components/` holds the **visuals**. They decide *how* the data looks.

This is the classic **"smart container, dumb children"** pattern. The page is
smart (it owns the hook); the components are dumb (they just render props).

---

## 3. `lib/types.ts` — Why We Use TypeScript Types

```ts
export type Knight = {
  id: string
  name: string
  power: number
}
```

A **type** describes the *shape* of our data. Once we say a `Knight` has `id`,
`name`, and `power`, TypeScript will warn us instantly if we typo `powre` or
forget a field. Types catch bugs **while you type**, not at runtime.

We also define `SortStep`, which is a **snapshot** of the algorithm at one
instant — the array order, which two knights are being compared, and which ones
are locked in place. We'll see why snapshots matter in section 5.

> **Beginner tip:** Keep shared types in one file. If the data shape changes,
> you change it once and TypeScript shows you every place that needs fixing.

---

## 4. `lib/knights.ts` — Generating Random Data

```ts
export function generateKnights(count = 8): Knight[] {
  return Array.from({ length: count }, (_, i) => ({
    id: crypto.randomUUID(),
    name: `${title} ${name}`,
    power: randomInt(10, 100),
  }))
}
```

- `Array.from({ length: count }, ...)` builds an array of a given size — a neat
  way to "loop" while returning a value for each slot.
- We give every knight a **stable, unique `id`**. This is crucial for React
  animations (see section 8).
- We **always return brand-new objects**. In React, a *new reference* is how we
  signal "the data changed, please re-render."

---

## 5. `lib/algorithms/` — The Most Important Idea

Animating an algorithm is hard if you sort and draw at the same time. So we
split it into **two phases**:

1. **Record:** run the algorithm normally, but each time something interesting
   happens (a comparison, a swap, a lock-in), push a **snapshot** into a
   `steps` array.
2. **Replay:** the UI plays those snapshots one-by-one on a timer, like frames
   of a film.

```ts
steps.push({
  order: [...arr],          // copy the current order
  comparing: [j, j + 1],    // which two we're comparing
  sorted: [...sortedIndices],
  swapped: false,
})
```

**Why copy with `[...arr]`?** If we pushed the array *reference* instead of a
copy, every snapshot would point at the same array and they'd all look
identical at the end. Copying "freezes" each moment in time.

### The Shared Contract (why algorithms are swappable)

Every file in `lib/algorithms/` exports an `Algorithm` object that looks the
same:

```ts
export const bubbleSort: Algorithm = {
  id: "bubble",
  name: "Bubble Sort",
  timeComplexity: "O(n²)",
  spaceComplexity: "O(1)",
  lore: "Knights repeatedly challenge nearby warriors...",
  explanation: "Compare each pair of neighbors and swap...",
  buildSteps,  // (knights) => SortStep[]
}
```

Because **all four share the exact same shape**, the visualizer can use any of
them without special-casing. The `index.ts` registry just collects them:

```ts
export const ALGORITHMS = { bubble, selection, merge, quick }
// later: const steps = ALGORITHMS[selectedId].buildSteps(knights)
```

### How Each Algorithm Works (plain English)

**Bubble Sort — `O(n²)` time, `O(1)` space.**
*"Knights repeatedly challenge nearby warriors until the army is ordered."*
Walk the list comparing neighbors. If the left knight is weaker, swap them so
stronger knights "bubble" to the front. After each pass the weakest remaining
knight is locked at the end. Simple, but slow because it may do ~n² comparisons.

**Selection Sort — `O(n²)` time, `O(1)` space.**
*"The king searches the battlefield for the strongest remaining knight."*
Scan the unsorted region to FIND the single strongest knight, then swap that
champion to the front. Lock it, shrink the unsorted region, repeat. Same number
of comparisons as bubble sort, but far fewer swaps (at most one per round).

**Merge Sort — `O(n log n)` time, `O(n)` space.**
*"The realm is split into ever-smaller war-camps, then fused into one host."*
A **divide-and-conquer** algorithm. Recursively split the army in half until
each piece is a single knight (a group of one is already sorted), then **merge**
neighbouring sorted pieces back together in order. Fast and stable, but needs
extra memory for the merge buffers (hence `O(n)` space). In our visualizer we
write each merged knight straight back into the main array so the bars always
show the real current order.

**Quick Sort — `O(n log n)` average time, `O(log n)` space.**
*"A champion pivot is chosen; the stronger rally to one flank, the weaker to
the other."*
Also divide-and-conquer. Pick a **pivot** knight (we use the last one — the
"Lomuto" scheme), then partition everyone into "stronger than pivot" and "weaker
than pivot". The pivot lands in its final position, and we recurse on each side.
Usually the fastest in practice, with very little extra memory.

### Recursion, for Beginners

Merge and Quick sort both use **recursion** — a function that calls itself on a
smaller piece of the problem until it hits a **base case** that's trivial to
solve (here: a slice of 0 or 1 knights, which is already sorted). If you've
never seen recursion, read `merge.ts` slowly: `mergeSort(left, mid)` and
`mergeSort(mid + 1, right)` each sort half, then `merge()` stitches them.

---

## 6. `hooks/use-sorting-visualizer.ts` — The Brain

This **custom hook** owns everything. A custom hook is just a function whose
name starts with `use` and that calls other hooks. It lets us bundle related
state and behavior so components stay clean.

### The State Variables (and Why Each Exists)

| State | Type | Why it exists |
|-------|------|---------------|
| `knights` | `Knight[]` | The source army. Changing it rebuilds the steps. |
| `stepIndex` | `number` | Which animation frame we're showing right now. |
| `isPlaying` | `boolean` | Whether the timer should advance frames. |
| `speed` | `number` | Delay (ms) between frames. Smaller = faster. |

We also store `algorithmId` (which algorithm is selected). Notice the **steps
are NOT their own state**. They are *derived* from `knights` AND the selected
`algorithm` using `useMemo`, so they can never fall out of sync:

```ts
const algorithm = ALGORITHMS[algorithmId]
const steps = useMemo(() => algorithm.buildSteps(knights), [knights, algorithm])
```

`useMemo` recomputes the steps **only when the army or the algorithm changes**,
not on every render. This is the moment the whole architecture pays off: picking
a different algorithm in the dropdown changes `algorithm`, which automatically
rebuilds `steps` — and every other line of code stays exactly the same.

### The Animation Loop (Step by Step)

```ts
useEffect(() => {
  if (!isPlaying || isFinished) return
  const timer = setTimeout(() => setStepIndex((prev) => prev + 1), speed)
  return () => clearTimeout(timer)
}, [isPlaying, stepIndex, speed, isFinished])
```

1. The effect runs after render whenever `isPlaying`, `stepIndex`, `speed`, or
   `isFinished` changes.
2. If we're paused or done, it does nothing.
3. Otherwise it schedules **one** frame advance after `speed` milliseconds.
4. The **cleanup function** (`return () => clearTimeout(timer)`) cancels the
   pending timer before the next run. Without cleanup, old timers stack up and
   cause flickering — a very common beginner bug.

Because advancing `stepIndex` changes state, the component re-renders, the
effect runs again, and it schedules the *next* frame. That's the loop.

### Why We Generate Knights in a `useEffect`

```ts
const [knights, setKnights] = useState<Knight[]>([])   // start empty
useEffect(() => { setKnights(generateKnights(8)) }, []) // fill on mount
```

`generateKnights` uses `Math.random()`. The server and the browser would roll
**different** random numbers, so the server HTML wouldn't match the client and
React throws a **hydration mismatch** error. By starting empty and generating
**after mount** (inside `useEffect` with `[]`), the random army only ever
exists in the browser. No mismatch.

### Why `useCallback` on the Actions

```ts
const generate = useCallback((count?) => { ... }, [])
```

`useCallback` returns the **same function reference** across renders (until its
dependencies change). This keeps things stable so child components don't
re-render just because a new function was created.

---

## 7. The Data Flow (How Everything Connects)

```
generateKnights()  ->  knights (state)
                          |
                          v
              useMemo -> steps[]   (all animation frames)
                          |
              stepIndex picks one -> currentStep
                          |
        order / comparing / sorted  (returned by the hook)
                          |
                          v
   page.tsx passes them down as props -> Battlefield -> KnightBar
```

**Data flows DOWN** (hook → page → components as props) and **actions flow UP**
(a button calls `onToggle`, which calls the hook's `toggle`). There is exactly
**one source of truth**: the hook. This makes bugs easy to find.

---

## 8. `components/battlefield.tsx` & `knight-bar.tsx` — The Animation Visuals

### Picking Each Knight's Visual State

In `Battlefield`, for each knight we decide if it's `comparing`, `sorted`, or
`idle` based on the current frame, then pass that as a prop:

```tsx
const isComparing = comparing && (index === comparing[0] || index === comparing[1])
const isSorted = sorted.includes(index)
const state = isSorted ? "sorted" : isComparing ? "comparing" : "idle"
```

`KnightBar` then just maps that `state` to a color. It holds **no logic** — pure
presentation.

### The Two Framer Motion Tricks

1. **`layout` prop** on each bar:

   ```tsx
   <motion.div layout>
   ```

   When a knight's position in the list changes (because of a swap), Framer
   Motion automatically animates it sliding to its new spot. We don't compute
   any coordinates ourselves — that's the magic of `layout`.

2. **Stable `key`** in the list:

   ```tsx
   {order.map((knight) => <KnightBar key={knight.id} ... />)}
   ```

   The `key` MUST be the knight's stable `id`, **not** the array index. React
   uses the key to know "this is the *same* knight that moved." If we used the
   index, React would think the *content* changed instead of the *position*,
   and the slide animation would break. **This is the #1 beginner mistake with
   list animations.**

3. **`AnimatePresence`** wraps the list so items can animate *out* when the army
   changes, and `animate={{ height }}` makes bars grow smoothly when a fresh
   army is summoned.

---

## 9. `components/control-panel.tsx` — A Controlled Component

The panel manages **no state itself**. It receives values (`isPlaying`,
`speed`, progress) and callbacks (`onToggle`, `onGenerate`, ...). This is the
**"data down, actions up"** pattern again.

One nice detail: humans think in *speed*, but the timer needs a *delay*. So the
slider inverts the value — dragging right lowers the delay (faster):

```ts
onValueChange={(values) => onSpeedChange(MAX_DELAY - values[0] + MIN_DELAY)}
```

---

## 9b. The Home Page — Background Layering, Card Colors & Layout

The home page (`components/realms/home-realm.tsx`) is the "main menu". A few
design decisions are worth explaining for beginners.

### Why the extra castle image was removed

An earlier version pasted a **second**, brighter copy of the castle image
directly onto the home page to make it feel epic. That was a mistake: it looked
like a flat, static photo stuck on top of the living world, and it duplicated
art that already exists. There should only ever be **one** world image — the
shared `WorldBackground` that sits behind every view.

So the extra `backgroundImage` layer was deleted. The home page no longer ships
its own castle picture at all.

### How the background layering now works

The real goal was never "add a castle" — it was "make the *existing* background
more visible on the home page". The global `WorldBackground` is intentionally
dark (its vignette, LAYER 8, darkens the edges so algorithm animations pop). We
must not change that global component, because it would affect every realm.

Instead, the home page adds a thin, image-free **reveal layer**:

- A translucent radial **moonlight wash** using `mix-blend-mode: screen`.
  `screen` blending can only ever *brighten* what's beneath it — so this gently
  lifts the middle of the existing scene and counteracts the global vignette,
  making the real castle + mountains show through more clearly.
- Two slim **readability gradients** that darken **only** the very top (behind
  the title) and the very bottom edge, leaving the center bright.

Because the reveal is just translucent light (not a photo), the global fog,
embers, and runes still drift **on top** of it. The background therefore stays a
living, layered world rather than a pasted flat image. -irm

### How each quest card gets its own color identity

To make the menu feel like a premium fantasy game, each realm card carries its
own hue. A single `REALM_THEMES` map holds four oklch colors per realm:

| Realm           | Color identity            |
| --------------- | ------------------------- |
| Sorting Rituals | warm orange/red battle    |
| Kingdom Roads   | cyan/teal map             |
| Dungeon Forge   | purple arcane dungeon     |
| Kingdom Network | green graph/network       |
| Royal Advisor   | gold magical advisor      |

The clever part: instead of writing five different sets of Tailwind classes, the
card sets the realm's colors as **CSS custom properties** (`--glow`, `--tint`,
`--ring`, `--label`) via inline `style`, then one generic set of classes
references them with `var(...)`. That gives each card a colored border, a subtle
top-to-bottom **tint gradient**, a tinted icon badge, colored "teaches" text,
and a colored "Enter" link — and on hover the matching **glow shadow** blooms.
One component, five identities, no class duplication. Text stays readable
because only borders/glows/accents are colored; the headings and body keep the
high-contrast theme colors. -irm

### Why the quest grid is a single desktop row (and how it stays responsive)

A main-menu chapter-select reads best as **one clean row**, so the grid forces
all five cards onto a single line on large screens:

```tsx
<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
```

Tailwind breakpoints are **mobile-first**: a class with no prefix applies to all
sizes, and each prefix overrides it from that width *and up*. So the grid reads
as a ladder, and the browser uses the **largest** matching rule:

| Class            | Applies from | Columns | Device          |
| ---------------- | ------------ | ------- | --------------- |
| `grid-cols-1`    | 0px          | 1       | phones          |
| `sm:grid-cols-2` | ≥ 640px      | 2       | large phones    |
| `md:grid-cols-3` | ≥ 768px      | 3       | tablets         |
| `lg:grid-cols-5` | ≥ 1024px     | 5       | desktop/laptops |

To fit five across, each card is compact (`p-4`, smaller icon/text, vertically
stacked footer) so it never overflows in the narrow desktop column. -irm

---

## 10. `app/layout.tsx` & `globals.css` — Theme, Fonts, Atmosphere

- **Fonts:** `Cinzel` (a medieval serif) for titles, `Geist` (clean sans) for
  body. `next/font` self-hosts them for speed and zero layout shift. We attach
  them as CSS variables and map them to Tailwind's `font-serif` / `font-sans`.
- **Theme:** We force the `dark` class and define a tight palette in
  `globals.css`: dark **stone** background, **parchment** text, royal **gold**
  primary, **rune cyan** accent, and **blood red** for active comparisons.
  Sticking to ~5 colors keeps the design cohesive.
- **Custom effects:** `.bg-rune-grid`, `.bg-fog`, and `.text-glow-gold` are
  plain CSS classes for bespoke artistic effects (engraved grid, drifting fog,
  glowing title) that don't map cleanly to utility classes.

### Common Tailwind Classes, Explained Simply

| Class | Meaning |
|-------|---------|
| `flex items-end justify-center` | Flex row; align children to the bottom; center horizontally. |
| `gap-3` | Space between flex/grid children. |
| `rounded-xl border bg-card/60` | Rounded corners, a border, card color at 60% opacity. |
| `backdrop-blur-sm` | Blurs whatever is behind the element (frosted glass). |
| `text-balance` / `text-pretty` | Nicer line breaks for headings/paragraphs. |
| `sm:h-[420px]` | Apply this height only on small screens and up (responsive). |
| `tabular-nums` | Numbers share equal width so they don't jitter as they change. |

---

## 10b. `components/world-background.tsx` — The Immersive World

The dark-fantasy atmosphere lives in one component layered *behind* everything.
A few important design rules make it immersive **without** distracting from the
algorithm or hurting performance:

- It is `fixed inset-0 -z-10` (pinned behind all content), `pointer-events-none`
  (never steals clicks), and `aria-hidden` (screen readers skip decoration).
- **All motion is pure CSS `@keyframes`**, not JavaScript. The browser runs CSS
  animations on the GPU compositor thread, so the fog keeps drifting smoothly
  even while React is busy re-rendering the sort. This is the single biggest
  performance trick for "lots of ambient motion".
- We **only animate `transform` and `opacity`** — never `width`/`top`/`left`.
  Those two properties don't trigger expensive layout recalculation, so the
  animation stays cheap.
- We honor `@media (prefers-reduced-motion: reduce)` and freeze the ambient
  animation for users who get motion sickness. Always do this for decorative
  motion — it's an accessibility must.

The layers, back to front: a gradient sky, a breathing moon halo, the AI-painted
ruined-castle silhouette (masked so its top fades into the sky), two drifting
fog sheets, rising ember particles, two flickering torches, pulsing rune glyphs,
and a vignette that darkens the edges to focus your eye on the battlefield.

> **Beginner note:** the ember and rune positions are computed **once** in a
> module-level array (outside the component), not in state. They never change,
> so there's no reason to recompute them on every render.

---

## 10c. `algorithm-selector.tsx` & `algorithm-info-panel.tsx`

The **selector** is a custom dropdown (a native `<select>` can't be styled into
glowing medieval scrollwork). It teaches the most common interactive-component
pattern: a piece of local `open` state, a document click listener to close when
you click outside (with proper cleanup!), and `AnimatePresence` so the menu
animates both in and out. It's a **controlled** component — the parent owns
*which* algorithm is selected; the selector only owns its own open/closed UI.
While the ritual is playing we pass `disabled` so you can't swap algorithms
mid-animation.

The **info panel** is pure presentation: it reads `name`, `timeComplexity`,
`spaceComplexity`, `lore`, and `explanation` straight from the algorithm's
metadata. Because it only reads the shared `Algorithm` shape, it never needs to
know anything specific about any one algorithm. The `key={algorithm.id}` on its
motion wrapper makes it re-play its entrance animation each time you switch.

---

## 11. How React Re-Renders Happen Here

1. You click **Begin Ritual** → `toggle()` sets `isPlaying = true`.
2. State changed → React re-renders the page.
3. The animation `useEffect` sees `isPlaying` is true and schedules a frame.
4. After `speed` ms, `setStepIndex(prev => prev + 1)` runs → state changed →
   re-render.
5. The hook returns the *new* `order/comparing/sorted` for the new frame.
6. New props flow into `Battlefield` → `KnightBar`, so the bars recolor and (if
   positions changed) Framer Motion animates them to new spots.
7. Steps 3–6 repeat until the last frame, where another effect flips
   `isPlaying` back to `false`.

> **Key mental model:** In React you don't "move" things manually. You change
> *state*, React re-renders with the new data, and the UI follows.

---

## 12. Beginner Mistakes This Project Avoids

- **Using the array index as a list `key`.** Breaks reordering animations. We
  use the stable `knight.id`.
- **Mutating shared arrays.** Bubble sort copies the array (`[...input]`) so it
  never corrupts the original `knights` state.
- **Calling `Math.random()` during render of an SSR'd component.** Causes
  hydration mismatches. We generate after mount in `useEffect`.
- **Forgetting to clean up timers.** We return `clearTimeout` from the effect.
- **Mixing logic into UI components.** Logic lives in `lib/` and the hook; the
  components only render.
- **Recomputing expensive work every render.** We wrap the sort in `useMemo`.

---

## 12b. The Royal Advisor — A Real AI Chatbot (OpenAI)

The **Royal Advisor** realm is a working AI chat. You type a question; a wise
medieval sage streams back a real, technically-accurate answer about the
kingdom's algorithms. It is built on the **Vercel AI SDK** talking directly to
the **OpenAI API** with the **`gpt-4o-mini`** model.

### The two pieces

1. **`app/api/advisor/route.ts`** — the **server** half. A Next.js Route
   Handler that receives the conversation, calls OpenAI with `streamText`, and
   streams the reply back.
2. **`components/realms/advisor-realm.tsx`** — the **client** half. It uses the
   `useChat` hook to send messages to `/api/advisor` and render the streaming
   answer.

```
Browser (advisor-realm.tsx, useChat)
        │  POST /api/advisor  { messages }
        ▼
Server  (app/api/advisor/route.ts)   ← reads OPENAI_API_KEY here, on the server
        │  streamText -> OpenAI (gpt-4o-mini)
        ▼
OpenAI streams tokens ─► server ─► browser types them out live
```

### API Security — why the key never leaks

A real API key is a **secret**, like a password. If it ended up in the browser,
anyone could open dev tools, copy it, and run up your bill. Two things keep it
safe in this project:

1. **The key is only read on the server.** `route.ts` is a Route Handler — its
   code runs on the server and is **never** sent to the browser. So
   `process.env.OPENAI_API_KEY` is read in a place the user can't see.
2. **The browser never talks to OpenAI directly.** It only talks to *our own*
   endpoint, `/api/advisor`. That endpoint adds the secret key and forwards the
   request to OpenAI. This is called a **server proxy** (or "backend for
   frontend") and it is the standard, safe pattern for calling any paid API
   that needs a secret.

> **Rule of thumb:** secret keys go on the server. The browser is a public
> place — assume anything sent there can be read by anyone. -irm

### Environment Variables — what they are and why we use them

An **environment variable** is a named value that lives *outside* your code, in
the environment the app runs in (your Vercel project settings, or a local
`.env.local` file). We read it with `process.env.OPENAI_API_KEY`.

Why not just write the key directly in the code?

- **Secrecy:** code gets committed to git and shared. A key hard-coded in the
  source would be leaked the moment the repo is shared. Env vars are never
  committed.
- **Rotation:** if a key is compromised, you swap the env var's value — no code
  change, no redeploy of new source.
- **Per-environment values:** you can use a test key locally and a production
  key in production, with the *same* code.

**The `NEXT_PUBLIC_` rule (important!):** Next.js only exposes an environment
variable to the browser if its name starts with `NEXT_PUBLIC_`. Our variable is
named `OPENAI_API_KEY` (no prefix), so Next.js keeps it **server-only** — it is
physically impossible for it to leak into the client bundle. Never put a secret
behind a `NEXT_PUBLIC_` name. -irm

### Keeping the answer streaming

`streamText(...).toUIMessageStreamResponse()` sends the reply as a stream
(Server-Sent Events) instead of one big blob at the end. The `useChat` hook on
the client understands that stream and appends each token as it arrives, which
is why the Advisor appears to "type" its answer in real time.

---

## 13. How to Extend It (Your Turn!)

- **Add a 5th algorithm (e.g. insertion sort):** create
  `lib/algorithms/insertion.ts` exporting an `Algorithm` object (copy the shape
  from `bubble.ts`), then add one line to `lib/algorithms/index.ts`. The
  dropdown, info panel, and visualizer all pick it up automatically — you don't
  touch any component. That's the whole point of the shared `Algorithm` type.
- Add a "knights count" control by calling `generate(count)` with a number
  (clamp it between `MIN_KNIGHT_COUNT` and `MAX_KNIGHT_COUNT` from
  `lib/constants.ts`).
- Add sound effects on each swap inside the animation `useEffect`.
- Add a "compare two algorithms side by side" race mode.

Happy questing through the Forgotten Kingdom! -irm
