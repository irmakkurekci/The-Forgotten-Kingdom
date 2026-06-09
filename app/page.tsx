"use client"

/**
 * app/page.tsx — THE FORGOTTEN KINGDOM (shell). -irm
 * ----------------------------------------------------------------------------
 * The app shell. Its only jobs now are: -irm
 *   1. Provide global state via <KingdomProvider>.
 *   2. Render the persistent world background + sidebar + top bar.
 *   3. Hand the main content area to <RealmRouter>, which swaps realms.
 *
 * Notice the page itself is tiny again. Each realm owns its own logic; the
 * shell just arranges the furniture. -irm
 */

import { KingdomProvider } from "@/components/forgotten-kingdom/kingdom-context"
import { WorldBackground } from "@/components/forgotten-kingdom/world-background"
import { KingdomSidebar } from "@/components/forgotten-kingdom/kingdom-sidebar"
import { KingdomTopbar } from "@/components/forgotten-kingdom/kingdom-topbar"
import { RealmRouter } from "@/components/forgotten-kingdom/realm-router"

export default function Page() {
  return (
    <KingdomProvider>
      <div className="relative min-h-screen">
        {/* The immersive world sits behind everything (fixed + -z-10). -irm */}
        <WorldBackground />

        <div className="relative flex min-h-screen">
          <KingdomSidebar />

          {/* The main column: a top bar + the active realm. -irm */}
          <div className="flex min-w-0 flex-1 flex-col">
            <KingdomTopbar />
            <main className="flex-1 px-4 py-8 sm:px-6 lg:px-10">
              <div className="mx-auto max-w-5xl">
                <RealmRouter />
              </div>
            </main>
          </div>
        </div>
      </div>
    </KingdomProvider>
  )
}
