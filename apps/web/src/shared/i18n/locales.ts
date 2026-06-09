export const defaultLocale = "en" as const

export const supportedLocales = ["en", "ru"] as const

export type Locale = (typeof supportedLocales)[number]

const supportedLocaleSet = new Set<string>(supportedLocales)

export function normalizeLocale(value: string | null | undefined) {
  if (!value) {
    return null
  }

  const normalized = value.trim().toLowerCase()
  const primaryLanguage = normalized.split("-")[0]

  if (supportedLocaleSet.has(normalized)) {
    return normalized as Locale
  }

  if (primaryLanguage && supportedLocaleSet.has(primaryLanguage)) {
    return primaryLanguage as Locale
  }

  return null
}

export function resolveLocaleFromLanguages(
  languages: readonly string[] | null | undefined
) {
  for (const language of languages ?? []) {
    const locale = normalizeLocale(language)

    if (locale) {
      return locale
    }
  }

  return defaultLocale
}

export function resolveLocaleFromAcceptLanguage(
  acceptLanguage: string | null | undefined
) {
  if (!acceptLanguage) {
    return defaultLocale
  }

  return resolveLocaleFromLanguages(
    acceptLanguage
      .split(",")
      .map((part) => part.split(";")[0]?.trim())
      .filter((language): language is string => Boolean(language))
  )
}
