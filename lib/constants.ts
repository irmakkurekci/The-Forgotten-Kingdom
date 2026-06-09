/**
 * lib/constants.ts
 * ----------------------------------------------------------------------------
 * Central home for "magic numbers" used across the app. -irm
 *
 * WHY a constants file?
 *   Scattering raw numbers (like 8, 300, 700) throughout the code is called
 *   "magic numbers" — nobody knows what they mean six months later. Naming
 *   them in ONE place makes the code self-documenting and means a single edit
 *   updates the whole app. This is a small habit that pays off hugely. -irm
 */

/** How many knights we summon by default. -irm */
export const DEFAULT_KNIGHT_COUNT = 8

/** Smallest / largest armies the user is allowed to summon. -irm */
export const MIN_KNIGHT_COUNT = 4
export const MAX_KNIGHT_COUNT = 14

/** Power values a knight can roll. -irm */
export const MIN_POWER = 10
export const MAX_POWER = 100

/* ----------------------------- ANIMATION TIMING ------------------------- */
/**
 * Playback delay between animation frames, in milliseconds. -irm
 * The slider lets the user pick any value between FAST and SLOW. Smaller
 * delay = faster ritual. -irm
 */
export const FAST_DELAY = 40 // fastest the slider allows
export const SLOW_DELAY = 700 // slowest the slider allows
export const DEFAULT_DELAY = 300 // starting speed
export const SPEED_STEP = 20 // slider granularity
