export const locales = ["en", "zh"] as const
export type Locale = (typeof locales)[number]
export const defaultLocale: Locale = "zh"

export function isValidLocale(v: string): v is Locale {
  return locales.includes(v as Locale)
}
