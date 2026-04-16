import { NextRequest, NextResponse } from "next/server"
import { locales, defaultLocale } from "./lib/i18n-config"

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Skip static files and API routes
  if (pathname.startsWith("/_next") || pathname.startsWith("/api") || pathname.includes(".")) {
    return NextResponse.next()
  }

  // Check if pathname has a valid locale
  const hasLocale = locales.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`))
  if (hasLocale) return NextResponse.next()

  // Detect locale from Accept-Language
  const acceptLang = request.headers.get("accept-language") || ""
  const preferred = acceptLang.startsWith("en") ? "en" : defaultLocale

  const url = request.nextUrl.clone()
  url.pathname = `/${preferred}${pathname}`
  return NextResponse.redirect(url)
}

export const config = {
  matcher: ["/((?!_next|api|favicon.ico|assets).*)"],
}
