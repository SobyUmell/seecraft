import { IBM_Plex_Mono, Manrope } from "next/font/google"
import { headers } from "next/headers"

import "@workspace/ui/globals.css"
import { QueryProvider } from "@/src/app/providers/query-provider"
import { I18nProvider } from "@/src/shared/i18n/i18n-provider"
import { resolveLocaleFromAcceptLanguage } from "@/src/shared/i18n/locales"
import { cn } from "@workspace/ui/lib/utils"
import { Toaster } from "@workspace/ui/components/sonner"

const fontSans = Manrope({
  subsets: ["latin", "cyrillic"],
  variable: "--font-sans",
})

const fontMono = IBM_Plex_Mono({
  weight: ["400", "500"],
  subsets: ["latin", "cyrillic"],
  variable: "--font-mono",
})

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const requestHeaders = await headers()
  const locale = resolveLocaleFromAcceptLanguage(
    requestHeaders.get("accept-language")
  )

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={cn(
        "antialiased",
        fontMono.variable,
        fontSans.variable,
        "font-sans"
      )}
    >
      <body>
        <I18nProvider initialLocale={locale}>
          <QueryProvider>{children}</QueryProvider>
          <Toaster />
        </I18nProvider>
      </body>
    </html>
  )
}
