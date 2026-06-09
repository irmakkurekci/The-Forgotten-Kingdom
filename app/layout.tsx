import type { Metadata } from "next"
// We load two Google fonts:
//   - Cinzel: an elegant Roman/medieval serif used for titles ("display"). -irm
//   - Geist:  a clean modern sans used for body text and UI labels. -irm
// next/font self-hosts these for us (fast + no layout shift). -irm
import { Cinzel, Geist } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"

// Each font is assigned to a CSS variable. Our globals.css maps these
// variables to Tailwind's font-serif / font-sans utilities. -irm
const display = Cinzel({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-display",
})
const body = Geist({
  subsets: ["latin"],
  variable: "--font-body",
})

// SEO + browser metadata for the kingdom. -irm
export const metadata: Metadata = {
  title: "The Forgotten Kingdom — Knight Ranking Hall",
  description:
    "A dark fantasy algorithm visualizer. Watch ancient magic sort the kingdom's knights with an animated bubble sort.",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    // `dark` forces our dark-fantasy theme tokens (defined in globals.css). -irm
    // The font variables are attached here so they're available everywhere. -irm
    <html lang="en" className={`dark ${display.variable} ${body.variable}`}>
      <body className="bg-background font-sans antialiased">
        {children}
        {process.env.NODE_ENV === "production" && <Analytics />}
      </body>
    </html>
  )
}
