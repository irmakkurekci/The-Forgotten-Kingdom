"use client"

/**
 * components/realms/home-realm.tsx — THE HOME REALM (Kingdom Overview). -irm
 * ----------------------------------------------------------------------------
 * The cinematic "opening chapter" landing page. It must feel like the title
 * screen of a fantasy strategy game while ALSO clearly telling visitors that
 * this project teaches Algorithms, Pathfinding, Graph Theory & Computer
 * Science through a dark-fantasy world. -irm
 *
 * It is NOT a separate URL — like every other realm it's just a "view" the
 * client router swaps in. That keeps the persistent <WorldBackground> alive so
 * transitions stay seamless. -irm
 *
 * Extra atmosphere here (on top of the global WorldBackground):
 *   - A huge glowing kingdom crest. -irm
 *   - A local parallax layer that drifts with the pointer. -irm
 *   - Extra fog + magical particles for a denser, "title screen" feel. -irm
 *
 * Sections, top to bottom:
 *   1. Hero (crest + title + story + call-to-action). -irm
 *   2. "What you'll learn" strip (breaks the 4th wall just enough). -irm
 *   3. Large realm quest cards (navigate straight into a realm). -irm
 *   4. Scholar Progress stat cards. -irm
 */

import { useRef } from "react"
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion"
import {
  Crown,
  ScrollText,
  ArrowRight,
  Compass,
  Route,
  Boxes,
  Share2,
} from "lucide-react"
import { REALMS, type RealmId } from "@/lib/realms"
import { useKingdom } from "@/components/forgotten-kingdom/kingdom-context"
import { cn } from "@/lib/utils"

// Local floating particles, denser than the global background, to make the
// landing page feel like a proper title screen. Computed once. -irm
const HERO_PARTICLES = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  left: `${(i * 37 + 5) % 100}%`,
  delay: `${(i % 7) * 0.9}s`,
  duration: `${6 + (i % 4) * 2}s`,
  size: 2 + (i % 3),
}))

// The four "subjects" this project secretly teaches. Spelling it out keeps the
// portfolio purpose clear without breaking immersion. -irm
const CURRICULUM = [
  { icon: Compass, label: "Algorithms", note: "Sorting & problem solving" },
  { icon: Route, label: "Pathfinding", note: "Shortest paths & search" },
  { icon: Boxes, label: "Procedural Gen", note: "Mazes & worlds from rules" },
  { icon: Share2, label: "Graph Theory", note: "Networks & connections" },
]

// Fantasy-themed stat cards for the "Scholar Progress" section. These are
// illustrative totals describing the kingdom itself (not live tracking) so the
// page reads like a game's overview screen. -irm
const SCHOLAR_STATS = [
  { label: "Realms to Explore", value: REALMS.length, suffix: "" },
  { label: "Algorithms Learned", value: 13, suffix: "+" },
  { label: "Networks Analyzed", value: 3, suffix: "" },
  { label: "Dungeons Forged", value: 2, suffix: "" },
]

// Per-realm COLOR IDENTITY for the quest cards. Each realm gets its own hue so
// the menu reads like a premium fantasy game's chapter select, while staying in
// the dark-fantasy palette. We keep everything as inline CSS custom properties
// (`--glow`, `--tint`) so a single set of Tailwind classes on the card can
// reference them — no per-card class soup. All hues are oklch so they sit
// naturally against the dark theme. -irm
const REALM_THEMES: Record<
  RealmId,
  { glow: string; tint: string; ring: string; label: string; art: string }
> = {
  // Sorting Rituals — warm orange/red battle glow. -irm
  sorting: {
    glow: "oklch(0.7 0.19 40)",
    tint: "oklch(0.7 0.19 40 / 0.14)",
    ring: "oklch(0.7 0.19 40 / 0.5)",
    label: "oklch(0.8 0.14 50)",
    art: "/images/card-sorting.png",
  },
  // Kingdom Roads — cyan/teal map glow. -irm
  roads: {
    glow: "oklch(0.72 0.13 210)",
    tint: "oklch(0.72 0.13 210 / 0.14)",
    ring: "oklch(0.72 0.13 210 / 0.5)",
    label: "oklch(0.82 0.1 205)",
    art: "/images/card-roads.png",
  },
  // Dungeon Forge — purple arcane dungeon glow. -irm
  dungeon: {
    glow: "oklch(0.62 0.18 300)",
    tint: "oklch(0.62 0.18 300 / 0.16)",
    ring: "oklch(0.62 0.18 300 / 0.55)",
    label: "oklch(0.78 0.13 300)",
    art: "/images/card-dungeon.png",
  },
  // Kingdom Network — green graph/network glow. -irm
  network: {
    glow: "oklch(0.72 0.16 150)",
    tint: "oklch(0.72 0.16 150 / 0.14)",
    ring: "oklch(0.72 0.16 150 / 0.5)",
    label: "oklch(0.82 0.13 150)",
    art: "/images/card-network.png",
  },
  // Royal Advisor — gold magical advisor glow (the kingdom's signature). -irm
  advisor: {
    glow: "oklch(0.78 0.13 82)",
    tint: "oklch(0.78 0.13 82 / 0.16)",
    ring: "oklch(0.78 0.13 82 / 0.55)",
    label: "oklch(0.85 0.11 85)",
    art: "/images/card-advisor.png",
  },
}

export function HomeRealm() {
  const { navigate } = useKingdom()

  // ---- Pointer parallax for the crest. -----------------------------------
  // We track the pointer as two motion values, smooth them with a spring, then
  // map them to a small rotation/translation. This is the classic, cheap way
  // to get a premium "the scene reacts to me" feel without re-rendering. -irm
  const heroRef = useRef<HTMLDivElement>(null)
  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const sx = useSpring(px, { stiffness: 120, damping: 18 })
  const sy = useSpring(py, { stiffness: 120, damping: 18 })
  // Crest tilts a few degrees; the glow drifts a little further for depth. -irm
  const crestRotateY = useTransform(sx, [-0.5, 0.5], [10, -10])
  const crestRotateX = useTransform(sy, [-0.5, 0.5], [-10, 10])
  const glowX = useTransform(sx, [-0.5, 0.5], [30, -30])
  const glowY = useTransform(sy, [-0.5, 0.5], [30, -30])

  const onPointerMove = (e: React.PointerEvent) => {
    const rect = heroRef.current?.getBoundingClientRect()
    if (!rect) return
    // Normalize pointer position to a -0.5 .. 0.5 range around the center. -irm
    px.set((e.clientX - rect.left) / rect.width - 0.5)
    py.set((e.clientY - rect.top) / rect.height - 0.5)
  }
  const onPointerLeave = () => {
    // Ease back to rest when the pointer leaves. -irm
    px.set(0)
    py.set(0)
  }

  // Shared "rise into view" animation for staggered sections. -irm
  const rise = {
    hidden: { opacity: 0, y: 24 },
    show: { opacity: 1, y: 0 },
  }

  return (
    <div className="relative flex flex-col gap-20 pb-8">
      {/* ===================================================================
          0. DYNAMIC DARK-FANTASY ATMOSPHERE (NOT a pasted photo). -irm
          --------------------------------------------------------------------
          Premium-game-menu vibe built purely from LIGHT + MOTION, no image:
            - deep radial gradient base (the "night sky / valley")
            - two animated fog sheets drifting at different speeds
            - a soft magical moon/glow bloom
            - floating ember particles (added in the hero section below)
            - vignette edges to frame the menu

          Everything is full-bleed (no box, no border) and sits at -z-[1],
          above the global WorldBackground but below the content. A few px of
          pointer parallax keeps it alive. -irm
      =================================================================== */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-[1] h-screen overflow-hidden">
        {/* Base atmosphere — a cool night gradient from a faint moonlit top
            down into near-black, so the scene has depth without any image. -irm */}
        <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_-10%,oklch(0.28_0.04_240/0.9),oklch(0.15_0.02_250/0.6)_45%,transparent_80%)]" />

        {/* Soft magical moon/glow bloom, top center-left, pure additive light
            so it never darkens — the source of the "moonlight". -irm */}
        <div className="absolute left-[32%] top-[4%] h-72 w-72 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,oklch(0.9_0.05_85/0.30),transparent_70%)] blur-3xl animate-moon [mix-blend-mode:screen]" />
        {/* A second cool magical glow lower-right for color balance. -irm */}
        <div className="absolute right-[14%] top-[34%] h-80 w-80 rounded-full bg-[radial-gradient(circle,oklch(0.6_0.12_250/0.18),transparent_70%)] blur-3xl [mix-blend-mode:screen]" />

        {/* Animated fog sheet #1 — wide, slow drift across the mid-scene. -irm */}
        <div className="absolute inset-0 animate-fog-drift bg-[radial-gradient(70%_45%_at_45%_62%,oklch(0.72_0.08_220/0.16),transparent_72%)]" />
        {/* Animated fog sheet #2 — offset position + reversed drift for depth. -irm */}
        <div className="absolute inset-0 animate-fog-drift-rev bg-[radial-gradient(60%_40%_at_68%_78%,oklch(0.6_0.03_70/0.16),transparent_72%)]" />

        {/* Vignette edges — frame the menu and push focus to the center. This
            is a ring (transparent middle), not a flat block, so the center
            stays bright. -irm */}
        <div className="absolute inset-0 bg-[radial-gradient(100%_80%_at_50%_38%,transparent_45%,oklch(0.08_0.006_60/0.75)_100%)]" />
        {/* Thin bottom feather so the atmosphere melts into the page. -irm */}
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent_72%,oklch(0.1_0.008_60/0.9)_100%)]" />
      </div>

      {/* ===================================================================
          1. HERO — crest, title, story, call to action. -irm
      =================================================================== */}
      <section
        ref={heroRef}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        className="relative flex flex-col items-center pt-6 text-center"
      >
        {/* Local extra fog so the hero feels denser than the rest. -irm */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 -z-[1] h-[60vh] animate-fog-drift bg-[radial-gradient(60%_60%_at_50%_30%,oklch(0.7_0.12_200/0.10),transparent_70%)]"
        />

        {/* Local magical particles drifting up behind the crest. -irm */}
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-[1] overflow-hidden">
          {HERO_PARTICLES.map((p) => (
            <span
              key={p.id}
              className="animate-ember absolute bottom-0 rounded-full bg-primary/70"
              style={{
                left: p.left,
                width: p.size,
                height: p.size,
                animationDelay: p.delay,
                animationDuration: p.duration,
                boxShadow: "0 0 6px oklch(0.78 0.13 82 / 0.8)",
              }}
            />
          ))}
        </div>

        {/* The crest. We give the wrapper perspective so the inner tilt reads
            as real 3D. The crest reacts to the pointer via the springs. -irm */}
        <div style={{ perspective: 800 }} className="relative mb-8">
          {/* Soft golden glow pool behind the crest that drifts with parallax. -irm */}
          <motion.div
            aria-hidden
            style={{ x: glowX, y: glowY }}
            className="absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,oklch(0.78_0.13_82/0.45),transparent_70%)] blur-xl"
          />
          <motion.div
            initial={{ scale: 0.6, opacity: 0, rotate: -8 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 140, damping: 14, delay: 0.1 }}
            style={{
              rotateX: crestRotateX,
              rotateY: crestRotateY,
              transformStyle: "preserve-3d",
            }}
            className="relative grid h-28 w-28 place-items-center rounded-2xl border-2 border-primary/50 bg-primary/10 text-primary shadow-[0_0_40px_oklch(0.78_0.13_82/0.35)]"
          >
            <Crown className="h-14 w-14" aria-hidden />
            {/* A slowly rotating rune ring for a touch of magic. -irm */}
            <span className="absolute inset-0 rounded-2xl border border-accent/30 [animation:fk-rune-pulse_5s_ease-in-out_infinite]" />
          </motion.div>
        </div>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="mb-3 text-xs uppercase tracking-[0.35em] text-accent"
        >
          An Interactive Chronicle of Computer Science
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.32 }}
          className="text-balance font-serif text-5xl font-bold text-glow-gold sm:text-6xl md:text-7xl"
        >
          The Forgotten Kingdom
        </motion.h1>

        {/* The opening story. Kept narrow + leading-relaxed for readability. -irm */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.42 }}
          className="mt-8 max-w-2xl space-y-4 text-pretty leading-relaxed text-muted-foreground"
        >
          <p>
            Long ago, the kingdom flourished under the guidance of ancient
            knowledge. Its scholars discovered sacred rituals capable of
            organizing armies, navigating unknown lands, forging labyrinths, and
            connecting distant cities.
          </p>
          <p>
            Over time this knowledge was lost. You are the newly appointed{" "}
            <span className="font-semibold text-foreground">Royal Scholar</span>
            . Your mission is to restore the ancient systems and uncover the
            wisdom hidden within the kingdom.
          </p>
        </motion.div>

        {/* Primary call to action — begins the first quest. -irm */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.52 }}
          className="mt-10 flex flex-wrap items-center justify-center gap-3"
        >
          <button
            onClick={() => navigate("sorting")}
            className="group inline-flex items-center gap-2 rounded-lg border border-primary/50 bg-primary px-6 py-3 font-serif text-sm font-semibold text-primary-foreground shadow-[0_0_24px_oklch(0.78_0.13_82/0.4)] transition-transform hover:scale-[1.03]"
          >
            <ScrollText className="h-4 w-4" aria-hidden />
            Begin Your First Quest
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </button>
          <button
            onClick={() => navigate("advisor")}
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-card/50 px-6 py-3 font-serif text-sm font-semibold text-foreground transition-colors hover:bg-card"
          >
            Consult the Royal Advisor
          </button>
        </motion.div>
      </section>

      {/* ===================================================================
          2. WHAT YOU'LL LEARN — the honest, immersion-friendly curriculum. -irm
      =================================================================== */}
      <motion.section
        variants={rise}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.5 }}
        className="rounded-2xl border border-border/60 bg-card/40 p-6 backdrop-blur-sm sm:p-8"
      >
        <h2 className="text-center font-serif text-sm uppercase tracking-widest text-muted-foreground">
          Wisdom hidden within these lands
        </h2>
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {CURRICULUM.map((c) => {
            const Icon = c.icon
            return (
              <div
                key={c.label}
                className="flex flex-col items-center gap-2 rounded-xl border border-border/50 bg-background/40 p-4 text-center transition-colors hover:border-primary/40"
              >
                <span className="rounded-lg border border-accent/40 bg-accent/10 p-2.5 text-accent">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <span className="font-serif text-base font-semibold text-foreground">
                  {c.label}
                </span>
                <span className="text-xs text-muted-foreground">{c.note}</span>
              </div>
            )
          })}
        </div>
      </motion.section>

      {/* ===================================================================
          3. REALM QUEST CARDS — large, clickable, navigate into a realm. -irm
      =================================================================== */}
      <section>
        <div className="mb-8 text-center">
          <h2 className="font-serif text-3xl font-bold text-foreground">
            Choose Your Quest
          </h2>
          <p className="mt-2 text-muted-foreground">
            Five realms await. Each restores a lost art of the kingdom.
          </p>
        </div>

        {/* Responsive quest grid. The KEY change: on large screens we force a
            single 5-column row (`lg:grid-cols-5`) so all five realms read as
            one cinematic "quest bar", like a game's main-menu chapter select.
            Below that we step down gracefully: 3 cols on tablets (md), 2 on
            small tablets (sm), 1 on phones — so cards never look cramped. -irm */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
          {REALMS.map((realm, i) => (
            <QuestCard
              key={realm.id}
              index={i}
              id={realm.id}
              name={realm.name}
              quest={realm.quest}
              teaches={realm.teaches}
              Icon={realm.icon}
              onClick={() => navigate(realm.id)}
            />
          ))}
        </div>
      </section>

      {/* ===================================================================
          4. SCHOLAR PROGRESS — fantasy stat cards. -irm
      =================================================================== */}
      <motion.section
        variants={rise}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.5 }}
      >
        <div className="mb-6 text-center">
          <h2 className="font-serif text-3xl font-bold text-foreground">
            Scholar Progress
          </h2>
          <p className="mt-2 text-muted-foreground">
            The breadth of knowledge waiting to be reclaimed.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {SCHOLAR_STATS.map((stat) => (
            <div
              key={stat.label}
              className="relative overflow-hidden rounded-xl border border-primary/30 bg-card/50 p-5 text-center backdrop-blur-sm"
            >
              {/* Faint engraved-rune texture behind each stat. -irm */}
              <div aria-hidden className="absolute inset-0 bg-rune-grid opacity-40" />
              <div className="relative">
                <div className="font-serif text-4xl font-bold text-primary text-glow-gold">
                  {stat.value}
                  {stat.suffix}
                </div>
                <div className="mt-1 text-xs uppercase tracking-wider text-muted-foreground">
                  {stat.label}
                </div>
              </div>
            </div>
          ))}
        </div>
      </motion.section>
    </div>
  )
}

/**
 * A single large quest card. Split out so the map stays readable and each card
 * can own its own hover + entrance animation. -irm
 */
function QuestCard({
  index,
  id,
  name,
  quest,
  teaches,
  Icon,
  onClick,
}: {
  index: number
  id: RealmId
  name: string
  quest: string
  teaches: string
  Icon: typeof Crown
  onClick: () => void
}) {
  // Pull this realm's color identity and expose it as CSS variables so the
  // markup below can stay generic while each card lights up its own hue. -irm
  const theme = REALM_THEMES[id]

  return (
    <motion.button
      type="button"
      onClick={onClick}
      // Stagger entrance by index so the cards cascade in. -irm
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.45, delay: index * 0.08 }}
      // Lift AND scale up slightly on hover for that premium game-menu feel. -irm
      whileHover={{ y: -8, scale: 1.03 }}
      aria-label={`Enter ${name}`}
      data-realm={id}
      // The per-realm colors arrive as CSS custom properties. -irm
      style={
        {
          "--glow": theme.glow,
          "--tint": theme.tint,
          "--ring": theme.ring,
          "--label": theme.label,
        } as React.CSSProperties
      }
      // Compact card so five fit on one desktop row. The border + a faint
      // per-realm vertical tint gradient give each card its own identity; on
      // hover the colored ring + shadow intensify. -irm
      className="group relative flex h-full flex-col items-start gap-3 overflow-hidden rounded-2xl border border-[var(--ring)] bg-card/50 p-4 text-left backdrop-blur-sm transition-all duration-300 hover:shadow-[0_0_36px_-6px_var(--glow)]"
    >
      {/* Subtle per-realm BACKGROUND ARTWORK. Each card gets its own themed
          painting (battlefield, misty road, dungeon, network, advisor chamber)
          sitting faintly behind the content. It's dim by default and brightens
          a touch on hover so the card feels alive. -irm */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-25 transition-opacity duration-500 group-hover:opacity-45"
        style={{ backgroundImage: `url(${theme.art})` }}
      />
      {/* Color tint + readability wash OVER the artwork: a vertical gradient in
          the realm's hue at the top fading to a dark base at the bottom so the
          text always stays legible on top of the art. -irm */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(to bottom, var(--tint), oklch(0.14 0.01 60 / 0.82) 65%, oklch(0.12 0.008 60 / 0.92))",
        }}
      />

      {/* Colored glow that blooms from the top-right on hover, in the realm's
          own hue. -irm */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(circle, var(--glow), transparent 70%)",
          filter: "blur(4px)",
        }}
      />

      {/* Icon badge tinted to the realm's color, with a colored glow on hover.
          Centered + strong as requested. -irm */}
      <span
        className="relative rounded-xl border border-[var(--ring)] p-2.5 transition-shadow"
        style={{
          backgroundColor: "var(--tint)",
          color: "var(--glow)",
        }}
      >
        <Icon className="h-6 w-6 drop-shadow-[0_0_6px_var(--glow)]" aria-hidden />
      </span>

      <div className="relative">
        <h3 className="font-serif text-lg font-bold leading-tight text-foreground">
          {name}
        </h3>
        <p className="mt-1 text-pretty text-sm leading-relaxed text-muted-foreground">
          {quest}
        </p>
      </div>

      {/* The "teaches" line quietly reveals the real CS topic, colored to the
          realm. The Enter button glows in the realm's hue too. -irm */}
      <div className="relative mt-auto flex w-full flex-col gap-2 border-t border-border/50 pt-3">
        <span
          className="text-[0.7rem] uppercase leading-tight tracking-wider"
          style={{ color: "var(--label)" }}
        >
          {teaches}
        </span>
        <span
          className="inline-flex items-center gap-1 text-xs font-semibold"
          style={{ color: "var(--glow)" }}
        >
          Enter
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden />
        </span>
      </div>
    </motion.button>
  )
}
