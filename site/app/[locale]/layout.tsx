"use client"

import { I18nContext, getTranslations } from "@/lib/i18n"
import { isValidLocale, locales, type Locale } from "@/lib/i18n-config"
import { useParams } from "next/navigation"

export default function LocaleLayout({ children }: { children: React.ReactNode }) {
  const params = useParams()
  const locale = (isValidLocale(params.locale as string) ? params.locale : "en") as Locale

  return (
    <I18nContext.Provider value={{ t: getTranslations(locale), locale }}>
      <div lang={locale}>{children}</div>
    </I18nContext.Provider>
  )
}
