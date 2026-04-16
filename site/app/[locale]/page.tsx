"use client"

import { useI18n } from "@/lib/i18n"
import { Sidebar } from "@/components/Sidebar"
import { FieldTable } from "@/components/FieldTable"
import { CodeBlock } from "@/components/CodeBlock"

function Section({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <section id={id} className="mb-16 scroll-mt-6">
      {children}
    </section>
  )
}

function Hr() {
  return <hr className="border-t border-border my-12" />
}

function Badge({ children, color }: { children: string; color: string }) {
  return <span className={`text-xs font-mono px-2.5 py-1 rounded border border-border ${color}`}>{children}</span>
}

function Endpoint({ method, path, desc }: { method: "POST" | "GET"; path: string; desc: string }) {
  const color = method === "POST" ? "bg-[var(--c-green-bg)] text-t-green" : "bg-[var(--c-blue-bg)] text-t-blue"
  return (
    <div className="flex items-center gap-3 bg-card border border-border rounded-lg px-5 py-4 my-4">
      <span className={`text-sm font-bold font-mono px-2.5 py-1 rounded ${color}`}>{method}</span>
      <span className="text-[15px] font-mono text-[var(--c-text)]">{path}</span>
      <span className="ml-auto text-[13px] text-dim hidden sm:block">{desc}</span>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    pending: "bg-[var(--c-badge-opt-bg)] text-dim",
    running: "bg-[var(--c-blue-bg)] text-t-blue",
    completed: "bg-[var(--c-green-bg)] text-t-green",
    error: "bg-[var(--c-red-bg)] text-t-red",
  }
  return <span className={`font-mono text-xs px-3 py-1 rounded font-semibold ${colors[status] || ""}`}>{status}</span>
}

function VerdictChip({ value, color }: { value: string; color: string }) {
  return <span className={`font-mono text-xs px-2.5 py-1 rounded ${color}`}>{value}</span>
}

export default function DocsPage() {
  const { t } = useI18n()

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="md:ml-[260px] flex-1 max-w-[960px] px-5 py-10 md:px-12 md:py-10 pb-32">

        {/* Introduction */}
        <Section id="introduction">
          <h2 className="text-3xl font-bold text-[var(--c-text)] mb-1">{t.title}</h2>
          <p className="text-sm text-dimmer mb-3">{t.fullName}</p>
          <p className="text-[15px] text-dim mb-4">{t.subtitle}</p>
          <p className="text-dim mb-3">{t.why}</p>
          <p className="text-dim font-semibold">{t.whySolution}</p>
          <div className="flex flex-wrap gap-2 mt-4">
            <Badge color="border-[var(--c-green-border)] text-t-green">{t.badgeAgnostic}</Badge>
            <Badge color="border-[var(--c-blue-border)] text-t-blue">{t.badgeExtensible}</Badge>
            <Badge color="border-[var(--c-yellow-border)] text-t-yellow">{t.badgeVersioned}</Badge>
            <Badge color="border-accent-light/50 text-accent-light">{t.badgeMultiLang}</Badge>
          </div>
        </Section>

        <Hr />

        {/* Protocol Flow */}
        <Section id="protocol-flow">
          <h2 className="text-2xl font-bold text-[var(--c-text)] mb-6">{t.flowTitle}</h2>
          <div className="bg-card border border-border rounded-lg p-6 md:p-8">
            {[
              { step: "1", title: t.flowStep1Title, lines: [<>
                <span className="font-mono text-accent-light">POST /check</span> {t.flowStep1Desc}
              </>, <>
                {t.flowStep1Result} <code className="bg-code px-1.5 py-0.5 rounded text-accent-light text-xs">{"{ id, status: \"pending\" }"}</code>
              </>] },
              { step: "2", title: t.flowStep2Title, lines: [<>
                <span className="font-mono text-accent-light">GET /check/{"{id}"}</span>
              </>, <>{t.flowStep2Desc}</>] },
              { step: "3", title: t.flowStep3Title, lines: [<>
                {t.flowStep3Status} <code className="bg-code px-1.5 py-0.5 rounded text-t-green text-xs">completed</code> {t.flowStep3Or} <code className="bg-code px-1.5 py-0.5 rounded text-t-red text-xs">error</code>
              </>, <>{t.flowStep3Desc}</>] },
            ].map((s, i) => (
              <div key={i} className="flex gap-4 mb-6 last:mb-0 relative pl-10">
                <div className="absolute left-0 top-0 w-7 h-7 rounded-full bg-accent text-[var(--c-text)] text-[13px] font-bold flex items-center justify-center">{s.step}</div>
                {i < 2 && <div className="absolute left-[13px] top-8 bottom-[-16px] w-0.5 bg-border" />}
                <div>
                  <h4 className="text-[15px] font-semibold text-[var(--c-text)] mb-1">{s.title}</h4>
                  {s.lines.map((line, j) => <p key={j} className="text-[13px] text-dim">{line}</p>)}
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Hr />

        {/* POST /check */}
        <Section id="submit">
          <h2 className="text-2xl font-bold text-[var(--c-text)] mb-2">{t.submitTitle}</h2>
          <Endpoint method="POST" path="/check" desc={t.submitDesc} />

          <h3 className="text-lg font-semibold text-[var(--c-text)] mt-8 mb-3">{t.requestBody}</h3>
          <FieldTable rows={[
            { name: "endpoint", type: "string (URI)", required: true, desc: t.fEndpoint },
            { name: "api_key", type: "string", required: true, desc: t.fApiKey },
            { name: "model", type: "string", required: true, desc: t.fModel },
            { name: "provider", type: "string", required: false, desc: t.fProvider },
            { name: "options.token_audit", type: "boolean", required: false, desc: t.fTokenAudit },
            { name: "options.checks", type: "string[]", required: false, desc: t.fChecks },
            { name: "options.timeout_ms", type: "integer", required: false, desc: t.fTimeoutMs },
            { name: "options.locale", type: "string", required: false, desc: t.fLocale },
            { name: "callback.url", type: "string (URI)", required: false, desc: t.fCallbackUrl },
            { name: "callback.headers", type: "object", required: false, desc: t.fCallbackHeaders },
            { name: "callback.trigger.on_status", type: "string[]", required: false, desc: t.fTriggerStatus },
            { name: "callback.trigger.on_verdict", type: "string[]", required: false, desc: t.fTriggerVerdict },
            { name: "callback.trigger.score_below", type: "number", required: false, desc: t.fTriggerScoreBelow },
            { name: "callback.trigger.score_above", type: "number", required: false, desc: t.fTriggerScoreAbove },
          ]} />

          <details className="my-4">
            <summary className="text-[13px] font-semibold text-accent-light cursor-pointer hover:text-[var(--c-text)]">{t.exampleReq}</summary>
            <CodeBlock>{`{
  "endpoint": "https://relay.example.com/v1",
  "api_key": "sk-ant-xxxxx",
  "model": "claude-sonnet-4-20250514",
  "options": { "token_audit": true, "locale": "zh" },
  "callback": {
    "url": "https://dashboard.example.com/webhook",
    "trigger": { "on_verdict": ["counterfeit", "suspicious"], "score_below": 70 }
  }
}`}</CodeBlock>
          </details>

          <h3 className="text-lg font-semibold text-[var(--c-text)] mt-8 mb-3">{t.response}</h3>
          <FieldTable rows={[
            { name: "id", type: "string (UUID)", required: true, desc: t.fRespId },
            { name: "status", type: "string", required: true, desc: t.fRespStatus },
            { name: "query_url", type: "string (URI)", required: false, desc: t.fRespQueryUrl },
          ]} />
          <CodeBlock>{`{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "status": "pending",
  "query_url": "https://cctest.ai/api/check/550e8400-e29b-41d4-a716-446655440000"
}`}</CodeBlock>
        </Section>

        <Hr />

        {/* GET /check/{id} */}
        <Section id="query">
          <h2 className="text-2xl font-bold text-[var(--c-text)] mb-2">{t.queryTitle}</h2>
          <Endpoint method="GET" path="/check/{id}" desc={t.queryDesc} />
          <p className="text-dim">{t.queryPoll} <code className="bg-code px-1.5 py-0.5 rounded text-accent-light text-xs">status</code> {t.queryIs} <code className="bg-code px-1.5 py-0.5 rounded text-t-green text-xs">completed</code> {t.queryOr} <code className="bg-code px-1.5 py-0.5 rounded text-t-red text-xs">error</code>.</p>

          <h3 className="text-lg font-semibold text-[var(--c-text)] mt-8 mb-3">{t.responseTopLevel}</h3>
          <FieldTable rows={[
            { name: "schema_version", type: "string", required: true, desc: t.fSchemaVersion },
            { name: "id", type: "string (UUID)", required: true, desc: t.fReportId },
            { name: "status", type: "string", required: true, desc: t.fReportStatus },
            { name: "progress", type: "object | null", required: false, desc: t.fProgress },
            { name: "error", type: "string | null", required: false, desc: t.fError },
            { name: "timestamp", type: "string (ISO 8601)", required: true, desc: t.fTimestamp },
            { name: "detector", type: "object", required: true, desc: t.fDetector },
            { name: "target", type: "object", required: true, desc: t.fTarget },
            { name: "verdict", type: "object | null", required: false, desc: t.fVerdictField },
            { name: "checks", type: "array", required: false, desc: t.fChecksField },
            { name: "cost", type: "object | null", required: false, desc: t.fCostField },
            { name: "metrics", type: "object", required: false, desc: t.fMetricsField },
            { name: "token_audit", type: "object", required: false, desc: t.fTokenAuditField },
          ]} />
        </Section>

        <Hr />

        {/* Status */}
        <Section id="status">
          <h2 className="text-2xl font-bold text-[var(--c-text)] mb-4">{t.statusTitle}</h2>
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <StatusBadge status="pending" />
            <span className="text-dimmer">&rarr;</span>
            <StatusBadge status="running" />
            <span className="text-dimmer">&rarr;</span>
            <StatusBadge status="completed" />
          </div>
          <div className="pl-[88px] flex items-center gap-2 mb-6">
            <span className="text-dimmer">&searr;</span>
            <StatusBadge status="error" />
          </div>

          <table className="w-full text-[13px] border-collapse my-4">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-2.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-dimmer">Status</th>
                <th className="text-left py-2.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-dimmer">{t.whatToExpect}</th>
              </tr>
            </thead>
            <tbody>
              {[
                { s: "pending", d: t.statusPendingDesc },
                { s: "running", d: t.statusRunningDesc },
                { s: "completed", d: t.statusCompletedDesc },
                { s: "error", d: t.statusErrorDesc },
              ].map((r) => (
                <tr key={r.s} className="border-b border-border/50">
                  <td className="py-2.5 px-3"><StatusBadge status={r.s} /></td>
                  <td className="py-2.5 px-3 text-dim">{r.d}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <h4 className="text-[15px] font-semibold text-[var(--c-text)] mt-6 mb-2">progress</h4>
          <FieldTable rows={[
            { name: "current", type: "integer", required: true, desc: t.fProgressCurrent },
            { name: "total", type: "integer", required: true, desc: t.fProgressTotal },
            { name: "percentage", type: "number", required: true, desc: t.fProgressPct },
            { name: "current_step", type: "string", required: true, desc: t.fProgressStep },
          ]} />
        </Section>

        <Hr />

        {/* Verdict */}
        <Section id="verdict">
          <h2 className="text-2xl font-bold text-[var(--c-text)] mb-2">{t.verdictTitle}</h2>
          <p className="text-dim mb-4">{t.verdictDesc}</p>

          <FieldTable rows={[
            { name: "result", type: "string", required: true, desc: t.fVerdictResult },
            { name: "confidence", type: "number", required: true, desc: t.fConfidence },
            { name: "score.total", type: "number", required: true, desc: t.fScoreTotal },
            { name: "score.max", type: "number", required: true, desc: t.fScoreMax },
            { name: "channel", type: "string | null", required: false, desc: t.fChannel },
            { name: "summary", type: "string", required: false, desc: t.fSummary },
          ]} />

          <h4 className="text-[15px] font-semibold text-[var(--c-text)] mt-6 mb-3">verdict.result</h4>
          <table className="w-full text-[13px] border-collapse my-3">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-2.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-dimmer">{t.verdictValue}</th>
                <th className="text-left py-2.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-dimmer">{t.verdictMeaning}</th>
                <th className="text-left py-2.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-dimmer">{t.verdictExample}</th>
              </tr>
            </thead>
            <tbody>
              {[
                { v: "authentic", c: "bg-[var(--c-green-bg)] text-t-green", m: t.verdictAuthentic, e: t.verdictAuthenticEx },
                { v: "authentic_degraded", c: "bg-[var(--c-yellow-bg)] text-t-yellow", m: t.verdictDegraded, e: t.verdictDegradedEx },
                { v: "third_party", c: "bg-[var(--c-blue-bg)] text-t-blue", m: t.verdictThirdParty, e: t.verdictThirdPartyEx },
                { v: "suspicious", c: "bg-[var(--c-orange-bg)] text-t-orange", m: t.verdictSuspicious, e: t.verdictSuspiciousEx },
                { v: "counterfeit", c: "bg-[var(--c-red-bg)] text-t-red", m: t.verdictCounterfeit, e: t.verdictCounterfeitEx },
                { v: "inconclusive", c: "bg-[var(--c-badge-opt-bg)] text-dim", m: t.verdictInconclusive, e: t.verdictInconclusiveEx },
              ].map((r) => (
                <tr key={r.v} className="border-b border-border/50">
                  <td className="py-2.5 px-3"><VerdictChip value={r.v} color={r.c} /></td>
                  <td className="py-2.5 px-3 text-dim">{r.m}</td>
                  <td className="py-2.5 px-3 text-dimmer">{r.e}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <h4 className="text-[15px] font-semibold text-[var(--c-text)] mt-6 mb-2">verdict.channel</h4>
          <div className="flex flex-wrap gap-1.5 my-2">
            {["anthropic", "openai", "google", "aws-bedrock", "azure", "vertex", "subscription", "reverse-proxy", "null"].map((c) => (
              <span key={c} className="font-mono text-xs px-2.5 py-1 rounded border border-border text-dim">{c}</span>
            ))}
          </div>
        </Section>

        <Hr />

        {/* Checks */}
        <Section id="checks">
          <h2 className="text-2xl font-bold text-[var(--c-text)] mb-2">{t.checksTitle}</h2>
          <p className="text-dim mb-4">{t.checksDesc}</p>

          <FieldTable rows={[
            { name: "id", type: "string", required: true, desc: t.fCheckId },
            { name: "category", type: "string", required: true, desc: t.fCheckCategory },
            { name: "name", type: "string", required: true, desc: t.fCheckName },
            { name: "status", type: "string", required: true, desc: t.fCheckStatus },
            { name: "score", type: "number", required: true, desc: t.fCheckScore },
            { name: "max_score", type: "number", required: true, desc: t.fCheckMaxScore },
            { name: "message", type: "string | null", required: false, desc: t.fCheckMessage },
            { name: "details", type: "object", required: false, desc: t.fCheckDetails },
          ]} />

          <h4 className="text-[15px] font-semibold text-[var(--c-text)] mt-6 mb-3">{t.categories}</h4>
          <table className="w-full text-[13px] border-collapse my-3">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-2.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-dimmer">Category</th>
                <th className="text-left py-2.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-dimmer">{t.description}</th>
              </tr>
            </thead>
            <tbody>
              {[
                { cat: "fingerprint", desc: t.catFingerprint },
                { cat: "protocol", desc: t.catProtocol },
                { cat: "signature", desc: t.catSignature },
                { cat: "capability", desc: t.catCapability },
                { cat: "behavior", desc: t.catBehavior },
                { cat: "usage", desc: t.catUsage },
              ].map((r) => (
                <tr key={r.cat} className="border-b border-border/50">
                  <td className="py-2.5 px-3 font-mono text-xs text-accent-light">{r.cat}</td>
                  <td className="py-2.5 px-3 text-dim">{r.desc}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <CodeBlock>{`{
  "id": "fingerprint.example_check",
  "category": "fingerprint",
  "name": "Example Check",
  "status": "passed",
  "score": 15,
  "max_score": 15,
  "message": null,
  "details": {}
}`}</CodeBlock>
        </Section>

        <Hr />

        {/* Cost */}
        <Section id="cost">
          <h2 className="text-2xl font-bold text-[var(--c-text)] mb-2">{t.costTitle}</h2>
          <p className="text-dim mb-4">{t.costDesc}</p>

          <FieldTable rows={[
            { name: "total_input_tokens", type: "integer", required: true, desc: t.fTotalInput },
            { name: "total_output_tokens", type: "integer", required: true, desc: t.fTotalOutput },
            { name: "total_cache_creation_tokens", type: "integer", required: false, desc: t.fCacheCreation },
            { name: "total_cache_read_tokens", type: "integer", required: false, desc: t.fCacheRead },
            { name: "total_requests", type: "integer", required: true, desc: t.fTotalRequests },
            { name: "estimated_cost_usd", type: "number | null", required: false, desc: t.fEstCost },
            { name: "breakdown[]", type: "array", required: false, desc: t.fBreakdown },
          ]} />

          <h4 className="text-[15px] font-semibold text-[var(--c-text)] mt-6 mb-2">{t.breakdownItem}</h4>
          <FieldTable rows={[
            { name: "phase", type: "string", required: true, desc: t.fPhase },
            { name: "requests", type: "integer", required: true, desc: t.fPhaseRequests },
            { name: "input_tokens", type: "integer", required: true, desc: t.fPhaseInput },
            { name: "output_tokens", type: "integer", required: true, desc: t.fPhaseOutput },
            { name: "estimated_cost_usd", type: "number | null", required: false, desc: t.fPhaseCost },
          ]} />

          <CodeBlock>{`{
  "total_input_tokens": 4520,
  "total_output_tokens": 12800,
  "total_requests": 18,
  "estimated_cost_usd": 0.35,
  "breakdown": [
    { "phase": "detection", "requests": 7, "input_tokens": 1200, "output_tokens": 3500, "estimated_cost_usd": 0.05 },
    { "phase": "token_audit", "requests": 11, "input_tokens": 3320, "output_tokens": 9300, "estimated_cost_usd": 0.30 }
  ]
}`}</CodeBlock>
        </Section>

        <Hr />

        {/* Metrics */}
        <Section id="metrics">
          <h2 className="text-2xl font-bold text-[var(--c-text)] mb-2">{t.metricsTitle}</h2>
          <p className="text-dim mb-4">{t.metricsDesc}</p>
          <FieldTable rows={[
            { name: "first_response_latency_ms", type: "number", required: false, desc: t.fLatency },
            { name: "tokens_per_second", type: "number", required: false, desc: t.fTps },
          ]} />
        </Section>

        <Hr />

        {/* Token Audit */}
        <Section id="token-audit">
          <h2 className="text-2xl font-bold text-[var(--c-text)] mb-2">{t.tokenAuditTitle}</h2>
          <p className="text-dim mb-4">{t.tokenAuditDesc}</p>

          <FieldTable rows={[
            { name: "enabled", type: "boolean", required: true, desc: t.fAuditEnabled },
            { name: "rounds", type: "integer", required: true, desc: t.fAuditRounds },
            { name: "total_cost_usd", type: "number", required: true, desc: t.fAuditTotalCost },
            { name: "baseline_cost_usd", type: "number", required: true, desc: t.fAuditBaseline },
            { name: "ratio", type: "number", required: true, desc: t.fAuditRatio },
            { name: "cache_hit_rate", type: "number | null", required: false, desc: t.fAuditCacheHit },
            { name: "anomalies[]", type: "array", required: true, desc: t.fAuditAnomalies },
            { name: "rows[]", type: "array", required: true, desc: t.fAuditRows },
          ]} />

          <h4 className="text-[15px] font-semibold text-[var(--c-text)] mt-6 mb-2">{t.anomalyTypes}</h4>
          <div className="flex flex-wrap gap-1.5 my-2">
            {[
              { v: "token_inflation", c: "border-[var(--c-red-border)]" },
              { v: "token_deflation", c: "border-[var(--c-yellow-border)]" },
              { v: "cache_anomaly", c: "border-[var(--c-orange-border)]" },
              { v: "cost_mismatch", c: "border-[var(--c-red-border)]" },
              { v: "missing_usage", c: "border-border" },
              { v: "other", c: "border-border" },
            ].map((a) => (
              <span key={a.v} className={`font-mono text-xs px-2.5 py-1 rounded border text-dim ${a.c}`}>{a.v}</span>
            ))}
          </div>

          <h4 className="text-[15px] font-semibold text-[var(--c-text)] mt-4 mb-2">{t.anomalySeverity}</h4>
          <div className="flex flex-wrap gap-1.5 my-2">
            <span className="font-mono text-xs px-2.5 py-1 rounded border border-[var(--c-blue-border)] text-t-blue">info</span>
            <span className="font-mono text-xs px-2.5 py-1 rounded border border-[var(--c-yellow-border)] text-t-yellow">warning</span>
            <span className="font-mono text-xs px-2.5 py-1 rounded border border-[var(--c-red-border)] text-t-red">critical</span>
          </div>
        </Section>

        <Hr />

        {/* Language Bindings */}
        <Section id="languages">
          <h2 className="text-2xl font-bold text-[var(--c-text)] mb-4">{t.langTitle}</h2>
          <table className="w-full text-[13px] border-collapse">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-2.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-dimmer">Language</th>
                <th className="text-left py-2.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-dimmer">Path</th>
                <th className="text-left py-2.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-dimmer">{t.description}</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-border/50"><td className="py-2.5 px-3 text-dim">TypeScript / JS</td><td className="py-2.5 px-3 font-mono text-xs text-accent-light">js/index.d.ts</td><td className="py-2.5 px-3 text-dim">{t.langTs}</td></tr>
              <tr className="border-b border-border/50"><td className="py-2.5 px-3 text-dim">Go</td><td className="py-2.5 px-3 font-mono text-xs text-accent-light">go/report.go, go/request.go</td><td className="py-2.5 px-3 text-dim">{t.langGo}</td></tr>
              <tr className="border-b border-border/50"><td className="py-2.5 px-3 text-dim">Rust</td><td className="py-2.5 px-3 font-mono text-xs text-accent-light">rust/report.rs, rust/request.rs</td><td className="py-2.5 px-3 text-dim">{t.langRust}</td></tr>
            </tbody>
          </table>
        </Section>

        <Hr />

        {/* Examples */}
        <Section id="examples">
          <h2 className="text-2xl font-bold text-[var(--c-text)] mb-4">{t.examplesTitle}</h2>
          <table className="w-full text-[13px] border-collapse">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-2.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-dimmer">File</th>
                <th className="text-left py-2.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-dimmer">{t.description}</th>
              </tr>
            </thead>
            <tbody>
              {[
                { f: "examples/request-basic.json", d: t.exReqBasic },
                { f: "examples/request-full.json", d: t.exReqFull },
                { f: "examples/claude-official.json", d: t.exClaudeOfficial },
                { f: "examples/claude-third-party.json", d: t.exClaudeThirdParty },
                { f: "examples/claude-counterfeit.json", d: t.exClaudeCounterfeit },
                { f: "examples/claude-running.json", d: t.exClaudeRunning },
                { f: "examples/claude-error.json", d: t.exClaudeError },
                { f: "examples/gpt-example.json", d: t.exGpt },
              ].map((r) => (
                <tr key={r.f} className="border-b border-border/50 hover:bg-[var(--c-hover)]">
                  <td className="py-2.5 px-3 font-mono text-xs text-accent-light">{r.f}</td>
                  <td className="py-2.5 px-3 text-dim">{r.d}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Section>

        {/* Footer */}
        <div className="text-center pt-10 text-dimmer text-[13px]">
          <p>LDS-API v1.0.0 &mdash; <a href="https://github.com/qyinter/LDS-API" className="text-accent-light hover:underline">GitHub</a> &mdash; {t.footer}</p>
        </div>

      </main>
    </div>
  )
}
