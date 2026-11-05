import type { ReactNode } from "react"
import { I18nProvider, type Locale } from "@/shared/i18n"
import { Toaster } from "@workspace/ui/components/sonner"
import { QueryProvider } from "./query-provider"

type AppProvidersProps = {
  children: ReactNode
  locale: Locale
}

export function AppProviders({ children, locale }: AppProvidersProps) {
  return (
    <I18nProvider initialLocale={locale}>
      <QueryProvider>{children}</QueryProvider>
      <Toaster />
    </I18nProvider>
  )
}
