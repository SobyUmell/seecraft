import type { Locale } from "./locales"
import { en, type Messages } from "./en"
import { ru } from "./ru"
export type { Messages } from "./en"
export const translations: Record<Locale, Messages> = {
  en,
  ru,
}
