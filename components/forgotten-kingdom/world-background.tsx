/**
 * components/forgotten-kingdom/world-background.tsx
 * ----------------------------------------------------------------------------
 * The immersive dark-fantasy WORLD that sits behind everything. -irm
 *
 * DESIGN GOAL (important!):
 *   This must feel cinematic but must NOT distract from the algorithm. So:
 *     - It is `fixed` and `-z-10` (behind all content). -irm
 *     - It is `pointer-events-none` so it never steals clicks. -irm
 *     - It is `aria-hidden` so screen readers skip the decoration. -irm
 *     - All motion is CSS-driven (GPU) so React stays free for the sort. -irm
 *
 * LAYERS, back to front: -irm
 *   1. Base vertical gradient (sky -> ground)
 *   2. Moon glow halo
 *   3. Distant mountains/castle silhouette image
 *   4. Two drifting fog sheets
 *   5. Floating embers / magical particles
 *   6. A pair of flickering torches
 *   7. Glowing runes scattered in the dark
 *   8. A vignette to focus the eye toward the center
 */

// This is a plain presentational component. We keep particle positions in a
// module-level array (computed once) instead of state — they never change, so
// there's no reason to re-render them. -irm

// Pre-computed ember particles. Defining these OUTSIDE the component means the
// array is created a single time, not on every render. -irm
const EMBERS = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  // spread across the width -irm
  left: `${(i * 53) % 100}%`,
  // staggered start + duration so they don't move in lockstep -irm
  delay: `${(i % 6) * 1.3}s`,
  duration: `${7 + (i % 5) * 2}s`,
  size: 2 + (i % 3),
}))

// Glowing rune glyphs scattered around. Using simple unicode-ish runes drawn
// as text keeps it lightweight (no extra images). -irm
const RUNES = [
  { glyph: "ᚠ", top: "18%", left: "8%", delay: "0s", size: "text-3xl" },
  { glyph: "ᚦ", top: "70%", left: "14%", delay: "1.5s", size: "text-2xl" },
  { glyph: "ᚱ", top: "30%", left: "88%", delay: "2.5s", size: "text-4xl" },
  { glyph: "ᛟ", top: "78%", left: "82%", delay: "0.8s", size: "text-3xl" },
  { glyph: "ᚷ", top: "50%", left: "50%", delay: "3.2s", size: "text-5xl" },
]

export function WorldBackground() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* LAYER 1 — base sky-to-ground gradient. -irm */}
      <div className="absolute inset-0 bg-gradient-to-b from-[oklch(0.13_0.01_60)] via-[oklch(0.16_0.012_60)] to-[oklch(0.1_0.008_60)]" />

      {/* LAYER 2 — moonlight halo, top-center, slowly breathing. -irm */}
      <div className="absolute left-1/2 top-[-12%] h-[42vh] w-[42vh] -translate-x-1/2 animate-moon rounded-full bg-[radial-gradient(circle,oklch(0.85_0.04_85/0.35),transparent_65%)]" />

      {/* LAYER 3 — the ruined castle + mountains silhouette. We anchor it to
          the bottom and fade its top into the sky with a mask. -irm */}
      <div
        className="absolute inset-x-0 bottom-0 h-[70vh] bg-cover bg-bottom bg-no-repeat opacity-60"
        style={{
          backgroundImage: "url(/images/kingdom-skyline.png)",
          // The mask fades the image out toward the top so there's no hard
          // edge between the artwork and the gradient sky. -irm
          maskImage:
            "linear-gradient(to bottom, transparent 0%, black 38%, black 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent 0%, black 38%, black 100%)",
        }}
      />

      {/* LAYER 4 — two fog sheets drifting at different speeds for depth. -irm */}
      <div className="absolute inset-0 animate-fog-drift bg-[radial-gradient(70%_50%_at_30%_80%,oklch(0.7_0.12_200/0.10),transparent_70%)]" />
      <div
        className="absolute inset-0 animate-fog-drift bg-[radial-gradient(60%_45%_at_75%_90%,oklch(0.6_0.02_70/0.14),transparent_70%)]"
        style={{ animationDelay: "-13s", animationDuration: "34s" }}
      />

      {/* LAYER 5 — floating embers / magical particles. -irm */}
      {EMBERS.map((e) => (
        <span
          key={e.id}
          className="animate-ember absolute bottom-[12%] rounded-full bg-primary/70"
          style={{
            left: e.left,
            width: e.size,
            height: e.size,
            animationDelay: e.delay,
            animationDuration: e.duration,
            boxShadow: "0 0 6px oklch(0.78 0.13 82 / 0.8)",
          }}
        />
      ))}

      {/* LAYER 6 — two burning torches near the bottom corners. Each torch is
          a small flame core + a soft glow halo, both flickering. -irm */}
      <Torch className="bottom-[14%] left-[6%]" />
      <Torch className="bottom-[14%] right-[6%]" />

      {/* LAYER 7 — glowing ancient runes pulsing in the dark. -irm */}
      {RUNES.map((r, i) => (
        <span
          key={i}
          className={`animate-rune absolute select-none font-serif text-accent ${r.size}`}
          style={{ top: r.top, left: r.left, animationDelay: r.delay }}
        >
          {r.glyph}
        </span>
      ))}

      {/* LAYER 8 — vignette: darken the edges so attention falls center. -irm */}
      <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_40%,transparent_55%,oklch(0.08_0.008_60/0.85)_100%)]" />
    </div>
  )
}

/**
 * A single flickering torch (flame core + glow halo). -irm
 * Split into its own tiny component so we don't repeat the markup twice. -irm
 */
function Torch({ className }: { className: string }) {
  return (
    <div className={`absolute ${className}`}>
      {/* Soft warm glow pool. -irm */}
      <div className="animate-torch absolute -inset-6 rounded-full bg-[radial-gradient(circle,oklch(0.78_0.14_60/0.45),transparent_70%)]" />
      {/* The flame itself. -irm */}
      <div
        className="animate-torch h-5 w-3 rounded-full bg-[radial-gradient(circle_at_50%_70%,oklch(0.85_0.16_75),oklch(0.6_0.2_40))]"
        style={{ boxShadow: "0 0 16px oklch(0.78 0.16 60 / 0.9)" }}
      />
    </div>
  )
}
