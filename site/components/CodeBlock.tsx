export function CodeBlock({ children, title }: { children: string; title?: string }) {
  return (
    <div className="my-3">
      {title && <div className="text-xs font-semibold text-accent-light mb-1">{title}</div>}
      <pre className="bg-code border border-border rounded-lg p-4 overflow-x-auto text-[13px] leading-relaxed font-mono text-dim">
        <code>{children}</code>
      </pre>
    </div>
  )
}
