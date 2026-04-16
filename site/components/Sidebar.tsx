"use client"

import { useI18n } from "@/lib/i18n"
import { useRouter } from "next/navigation"
import type { Locale } from "@/lib/i18n-config"
import { ThemeToggle } from "./ThemeToggle"

function NavGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-2">
      <div className="px-5 py-1.5 text-[11px] font-bold uppercase tracking-widest text-dimmer">{title}</div>
      {children}
    </div>
  )
}

function NavItem({ href, children, badge }: { href: string; children: React.ReactNode; badge?: { label: string; color: string } }) {
  return (
    <a
      href={href}
      className="flex items-center gap-2 px-5 py-1.5 text-[13px] text-dim hover:text-[var(--c-text)] hover:bg-[var(--c-hover)] transition-colors"
    >
      {badge && (
        <span className={`text-[10px] font-bold font-mono px-1.5 py-0.5 rounded ${badge.color}`}>
          {badge.label}
        </span>
      )}
      {children}
    </a>
  )
}

export function Sidebar() {
  const { t, locale } = useI18n()
  const router = useRouter()

  const switchLocale = (newLocale: Locale) => {
    router.push(`/${newLocale}`)
  }

  return (
    <nav className="fixed top-0 left-0 w-[260px] h-screen bg-sidebar-bg border-r border-border overflow-y-auto py-6 z-50 hidden md:block">
      <div className="px-5 pb-5 border-b border-border mb-4">
        <h1 className="text-base font-bold text-[var(--c-text)]">LDS-API</h1>
        <div className="flex items-center gap-2 mt-2">
          <span className="text-[11px] px-2 py-0.5 rounded-full bg-accent text-white font-semibold">v1.0.0</span>
          <div className="flex items-center gap-1.5 ml-auto">
            {(["zh", "en"] as const).map((l) => (
              <button
                key={l}
                onClick={() => switchLocale(l)}
                className={`text-[11px] px-2 py-0.5 rounded transition-colors ${
                  locale === l ? "bg-accent/15 text-accent-light font-semibold" : "text-dimmer hover:text-[var(--c-text)]"
                }`}
              >
                {l === "en" ? "EN" : "CN"}
              </button>
            ))}
            <ThemeToggle />
          </div>
        </div>
      </div>

      <NavGroup title={t.navOverview}>
        <NavItem href="#introduction">{t.navIntro}</NavItem>
        <NavItem href="#protocol-flow">{t.navFlow}</NavItem>
      </NavGroup>

      <NavGroup title={t.navEndpoints}>
        <NavItem href="#submit" badge={{ label: "POST", color: "bg-[var(--c-green-bg)] text-t-green" }}>/check</NavItem>
        <NavItem href="#query" badge={{ label: "GET", color: "bg-[var(--c-blue-bg)] text-t-blue" }}>/check/{"{id}"}</NavItem>
      </NavGroup>

      <NavGroup title={t.navReport}>
        <NavItem href="#status">{t.navStatus}</NavItem>
        <NavItem href="#verdict">{t.navVerdict}</NavItem>
        <NavItem href="#checks">{t.navChecks}</NavItem>
        <NavItem href="#cost">{t.navCost}</NavItem>
        <NavItem href="#metrics">{t.navMetrics}</NavItem>
        <NavItem href="#token-audit">{t.navTokenAudit}</NavItem>
      </NavGroup>

      <NavGroup title={t.navResources}>
        <NavItem href="#languages">{t.navLanguages}</NavItem>
        <NavItem href="#examples">{t.navExamples}</NavItem>
        <NavItem href="https://github.com/qyinter/LDS-API">GitHub</NavItem>
      </NavGroup>
    </nav>
  )
}
