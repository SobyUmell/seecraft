"use client"

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"
import {
  defaultLocale,
  resolveLocaleFromLanguages,
  type Locale,
} from "./locales"
import { translations, type Messages } from "./translations"

type I18nContextValue = {
  locale: Locale
  messages: Messages
}

const I18nContext = createContext<I18nContextValue | null>(null)

type I18nProviderProps = {
  children: ReactNode
  initialLocale: Locale
}

function getBrowserLocale() {
  const languages =
    navigator.languages.length > 0 ? navigator.languages : [navigator.language]

  return resolveLocaleFromLanguages(languages)
}

export function I18nProvider({ children, initialLocale }: I18nProviderProps) {
  const [locale, setLocale] = useState(initialLocale)

  useEffect(() => {
    function syncBrowserLocale() {
      setLocale(getBrowserLocale())
    }

    syncBrowserLocale()
    window.addEventListener("languagechange", syncBrowserLocale)

    return () => window.removeEventListener("languagechange", syncBrowserLocale)
  }, [])

  useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      messages: translations[locale],
    }),
    [locale]
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const context = useContext(I18nContext)

  if (!context) {
    return {
      locale: defaultLocale,
      messages: translations[defaultLocale],
    }
  }

  return context
}

export function useTranslations() {
  return useI18n().messages
}
