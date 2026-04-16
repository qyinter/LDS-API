"use client"

import { useI18n } from "@/lib/i18n"

export type FieldRow = {
  name: string
  type: string
  required: boolean
  desc: string
}

export function FieldTable({ rows }: { rows: FieldRow[] }) {
  const { t } = useI18n()
  return (
    <div className="overflow-x-auto my-3">
      <table className="w-full text-[13px] border-collapse">
        <thead>
          <tr className="border-b border-border">
            <th className="text-left py-2.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-dimmer">{t.field}</th>
            <th className="text-left py-2.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-dimmer">{t.type}</th>
            <th className="text-left py-2.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-dimmer"></th>
            <th className="text-left py-2.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-dimmer">{t.description}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name} className="border-b border-border/50 hover:bg-[var(--c-hover)]">
              <td className="py-2.5 px-3 font-mono text-xs text-accent-light whitespace-nowrap">{r.name}</td>
              <td className="py-2.5 px-3 font-mono text-xs text-dimmer whitespace-nowrap">{r.type}</td>
              <td className="py-2.5 px-3">
                {r.required ? (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--c-badge-req-bg)] text-[var(--c-badge-req-text)] font-semibold">{t.required}</span>
                ) : (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--c-badge-opt-bg)] text-[var(--c-badge-opt-text)] font-semibold">{t.optional}</span>
                )}
              </td>
              <td className="py-2.5 px-3 text-dim">{r.desc}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
