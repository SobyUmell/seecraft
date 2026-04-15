import { IBM_Plex_Mono, Manrope } from "next/font/google"

import "@workspace/ui/globals.css"
import "./theme.css"
import { ThemeProvider } from "@/components/theme-provider"
import { QueryProvider } from "@/src/app/providers/query-provider"
import { cn } from "@workspace/ui/lib/utils"

const fontSans = Manrope({
  subsets: ["latin"],
  variable: "--font-sans",
})

const fontMono = IBM_Plex_Mono({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--font-mono",
})

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        fontMono.variable,
        fontSans.variable,
        "font-sans"
      )}
    >
      <body>
        <ThemeProvider>
          <QueryProvider>{children}</QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
