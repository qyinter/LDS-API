# LDS-API

**LDS** (LLM Detection Schema) — A universal, provider-agnostic protocol for standardizing LLM API endpoint detection and verification.

## Why?

The LLM relay/proxy ecosystem has many detection platforms, each with its own output format. Third-party tools (dashboards, monitoring systems, relay panels) need to write separate adapters for each platform.

**LDS** solves this by defining a single, open standard that all detection platforms can adopt — so consumers only need one integration.

## Protocol Flow

```
┌────────────────────────────────────────────────────────────┐
│  1. POST /check                                            │
│     Body:     request.schema.json                          │
│     Returns:  accepted.schema.json  { id, status }  │
├────────────────────────────────────────────────────────────┤
│  2. GET /check/{id}                                        │
│     Returns:  report.schema.json                           │
│                                                            │
│     Status:   pending → running → completed                │
│                            └───→ error                     │
│                                                            │
│     Poll until status is "completed" or "error".           │
└────────────────────────────────────────────────────────────┘
```

## Features

- **Universal** — Works for any LLM provider (Claude, GPT, Gemini, Deepseek, etc.)
- **Extensible** — Pluggable check system with dot-notation IDs; unknown checks are safely skipped
- **Complete** — Covers request, submission, verdict, checks, cost, metrics, and token auditing
- **Lifecycle** — Single report schema covers pending/running/completed/error states
- **Versioned** — Follows semver for backward compatibility
- **Multi-language** — Type definitions for TypeScript, Go, and Rust

---

## Schema Files

| File | Purpose |
|------|---------|
| [`request.schema.json`](./schema/v1/request.schema.json) | Detection task submission |
| [`accepted.schema.json`](./schema/v1/accepted.schema.json) | Submission response (task ID) |
| [`report.schema.json`](./schema/v1/report.schema.json) | Detection report (full lifecycle) |
| [`check.schema.json`](./schema/v1/check.schema.json) | Individual check result |
| [`token_audit.schema.json`](./schema/v1/token_audit.schema.json) | Token usage audit |

## Language Bindings

| Language | Path |
|----------|------|
| TypeScript/JS | [`js/index.d.ts`](./js/index.d.ts) |
| Go | [`go/report.go`](./go/report.go) [`go/request.go`](./go/request.go) |
| Rust | [`rust/report.rs`](./rust/report.rs) [`rust/request.rs`](./rust/request.rs) |

---

## API Reference

### POST /check — Submit Detection Task

Submit a detection request. Returns a task ID for polling.

**Request Body** (`request.schema.json`)

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `endpoint` | `string` (URI) | Yes | API endpoint URL to test |
| `api_key` | `string` | Yes | API key (platforms MUST NOT store this) |
| `model` | `string` | Yes | Target model identifier |
| `provider` | `string` | No | LLM provider (`anthropic`, `openai`, `google`, etc.) |
| `options.token_audit` | `boolean` | No | Enable token usage auditing. Default: `false` |
| `options.checks` | `string[]` | No | Specific check IDs to run. Default: all |
| `options.timeout_ms` | `integer` | No | Per-step timeout (1000–300000). Default: `60000` |
| `options.locale` | `string` | No | Locale for messages (`zh`, `en`, `ja`, `ko`) |
| `callback.url` | `string` (URI) | No | Webhook URL to receive the completed report |
| `callback.headers` | `object` | No | Custom headers for the callback |
| `callback.trigger.on_status` | `string[]` | No | Fire only when status matches (`completed`, `error`) |
| `callback.trigger.on_verdict` | `string[]` | No | Fire only when verdict matches |
| `callback.trigger.score_below` | `number` | No | Fire only when score < threshold |
| `callback.trigger.score_above` | `number` | No | Fire only when score > threshold |

<details>
<summary>Example: Minimal request</summary>

```json
{
  "endpoint": "https://api.anthropic.com",
  "api_key": "sk-ant-xxxxx",
  "model": "claude-sonnet-4-20250514"
}
```
</details>

<details>
<summary>Example: Full request with callback</summary>

```json
{
  "endpoint": "https://relay.example.com/v1",
  "api_key": "sk-ant-xxxxx",
  "model": "claude-sonnet-4-20250514",
  "provider": "anthropic",
  "options": {
    "token_audit": true,
    "timeout_ms": 30000,
    "locale": "zh"
  },
  "callback": {
    "url": "https://dashboard.example.com/webhook",
    "headers": { "Authorization": "Bearer secret" },
    "trigger": {
      "on_status": ["completed", "error"],
      "on_verdict": ["counterfeit", "suspicious"],
      "score_below": 70
    }
  }
}
```
</details>

**Response** (`accepted.schema.json`)

| Field | Type | Description |
|-------|------|-------------|
| `id` | `string` (UUID) | Task ID — use this to poll |
| `status` | `string` | Always `"pending"` |
| `query_url` | `string` (URI) | Optional full URL to poll |

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "status": "pending",
  "query_url": "https://cctest.ai/api/check/550e8400-e29b-41d4-a716-446655440000"
}
```

---

### GET /check/{id} — Poll Detection Report

Returns the detection report. Poll until `status` is `completed` or `error`.

**Response** (`report.schema.json`)

#### Top-Level Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `schema_version` | `string` | Yes | Schema version (e.g., `"1.0.0"`) |
| `id` | `string` (UUID) | Yes | Report identifier |
| `status` | `string` | Yes | `pending` \| `running` \| `completed` \| `error` |
| `progress` | `object \| null` | No | Progress info (when `running`) |
| `error` | `string \| null` | No | Error message (when `error`) |
| `timestamp` | `string` (ISO 8601) | Yes | Creation or completion time |
| `detector` | `object` | Yes | Detection platform info |
| `target` | `object` | Yes | What was tested |
| `verdict` | `object \| null` | No | Final conclusion (when `completed`) |
| `checks` | `array` | No | Check results (partial when `running`) |
| `cost` | `object \| null` | No | Resource consumption (cumulative) |
| `metrics` | `object` | No | Performance snapshot |
| `token_audit` | `object` | No | Token audit (when enabled and `completed`) |

#### Status Lifecycle

```
pending ──→ running ──→ completed
                └────→ error
```

| Status | What to expect |
|--------|----------------|
| `pending` | Only meta fields populated |
| `running` | `progress` populated; `checks`/`cost` contain partial data |
| `completed` | All fields populated; `verdict` has final conclusion |
| `error` | `error` has failure message; `checks`/`cost` have data up to failure |

#### progress

| Field | Type | Description |
|-------|------|-------------|
| `current` | `integer` | Current step number |
| `total` | `integer` | Total steps |
| `percentage` | `number` | 0.0 to 1.0 |
| `current_step` | `string` | Step ID (`tag`, `structure`, `behavior`, `signature`, etc.) |

#### detector

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | `string` | Yes | Platform name (e.g., `"CCTest"`) |
| `version` | `string` | Yes | Platform version |
| `homepage` | `string` (URI) | No | Platform URL |

#### target

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `endpoint` | `string` (URI) | Yes | Tested endpoint |
| `provider` | `string` | Yes | Declared provider |
| `model.requested` | `string` | Yes | Model ID in request |
| `model.responded` | `string \| null` | No | Model ID from response |

#### verdict

Present when `status` is `completed`.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `result` | `string` | Yes | Verdict enum (see below) |
| `confidence` | `number` | Yes | 0.0 to 1.0 |
| `score.total` | `number` | Yes | Total score |
| `score.max` | `number` | Yes | Maximum possible score |
| `channel` | `string \| null` | No | Detected channel |
| `summary` | `string` | No | Human-readable summary |

**Verdict Values**

| Value | Meaning |
|-------|---------|
| `authentic` | Genuine, official source |
| `authentic_degraded` | Genuine but with structural issues |
| `third_party` | Real model, non-official channel |
| `suspicious` | Signs of tampering or reverse-proxy |
| `counterfeit` | Not the claimed model |
| `inconclusive` | Cannot determine |

**Channel Values**

| Value | Description |
|-------|-------------|
| `anthropic` / `openai` / `google` | Official provider API |
| `aws-bedrock` | AWS Bedrock |
| `azure` | Azure OpenAI |
| `vertex` | Google Vertex AI |
| `subscription` | Subscription (e.g., Claude Max) |
| `reverse-proxy` | Reversed from another platform |
| `null` | Not determinable |

#### checks[]

Each check is a self-contained result object.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | `string` | Yes | Dot-notation ID (e.g., `fingerprint.example_check`) |
| `category` | `string` | Yes | `fingerprint` \| `protocol` \| `signature` \| `capability` \| `behavior` \| `usage` |
| `name` | `string` | Yes | Human-readable name |
| `status` | `string` | Yes | `passed` \| `failed` \| `skipped` \| `error` |
| `score` | `number` | Yes | Points awarded |
| `max_score` | `number` | Yes | Maximum possible |
| `message` | `string \| null` | No | Explanation |
| `details` | `object` | No | Check-specific data (schema varies by ID) |

**Check Categories**

| Category | Description |
|----------|-------------|
| `fingerprint` | Model identity fingerprinting |
| `protocol` | API protocol compliance |
| `signature` | Cryptographic verification |
| `capability` | Feature support testing |
| `behavior` | Behavioral verification |
| `usage` | Token/cost analysis |

#### cost

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `total_input_tokens` | `integer` | Yes | Total input tokens |
| `total_output_tokens` | `integer` | Yes | Total output tokens |
| `total_cache_creation_tokens` | `integer` | No | Cache creation tokens |
| `total_cache_read_tokens` | `integer` | No | Cache read tokens |
| `total_requests` | `integer` | Yes | Total API requests |
| `estimated_cost_usd` | `number \| null` | No | Estimated cost in USD |
| `breakdown[]` | `array` | No | Per-phase breakdown |

**breakdown[] item**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `phase` | `string` | Yes | `"detection"`, `"token_audit"`, etc. |
| `requests` | `integer` | Yes | Requests in this phase |
| `input_tokens` | `integer` | Yes | Input tokens |
| `output_tokens` | `integer` | Yes | Output tokens |
| `estimated_cost_usd` | `number \| null` | No | Phase cost |

#### metrics

| Field | Type | Description |
|-------|------|-------------|
| `first_response_latency_ms` | `number` | Time to first response (ms) |
| `tokens_per_second` | `number` | Output speed (tokens/sec) |

#### token_audit

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `enabled` | `boolean` | Yes | Whether auditing was performed |
| `rounds` | `integer` | Yes | Number of audit rounds |
| `total_cost_usd` | `number` | Yes | Actual total cost |
| `baseline_cost_usd` | `number` | Yes | Expected cost |
| `ratio` | `number` | Yes | actual/baseline (1.0=honest, >1.2=suspicious) |
| `cache_hit_rate` | `number \| null` | No | 0.0 to 1.0 |
| `anomalies[]` | `array` | Yes | Detected issues |
| `rows[]` | `array` | Yes | Per-round data |

**anomalies[] item**

| Field | Type | Description |
|-------|------|-------------|
| `type` | `string` | `token_inflation` \| `token_deflation` \| `cache_anomaly` \| `cost_mismatch` \| `missing_usage` \| `other` |
| `severity` | `string` | `info` \| `warning` \| `critical` |
| `message` | `string` | Description |
| `round` | `integer \| null` | Which round (null = overall) |

<details>
<summary>Example: Completed report (official Claude)</summary>

```json
{
  "schema_version": "1.0.0",
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "status": "completed",
  "progress": null,
  "error": null,
  "timestamp": "2026-04-16T12:34:56Z",
  "detector": {
    "name": "CCTest",
    "version": "2.0.0",
    "homepage": "https://cctest.ai"
  },
  "target": {
    "endpoint": "https://api.anthropic.com",
    "provider": "anthropic",
    "model": {
      "requested": "claude-sonnet-4-20250514",
      "responded": "claude-sonnet-4-20250514"
    }
  },
  "verdict": {
    "result": "authentic",
    "confidence": 1.0,
    "score": { "total": 100, "max": 100 },
    "channel": "anthropic",
    "summary": "Official Claude via Anthropic Console"
  },
  "checks": [
    { "id": "example.check_1", "category": "fingerprint", "name": "Check 1", "status": "passed", "score": 15, "max_score": 15 },
    { "id": "example.check_2", "category": "protocol", "name": "Check 2", "status": "passed", "score": 20, "max_score": 20 }
  ],
  "cost": {
    "total_input_tokens": 4520,
    "total_output_tokens": 12800,
    "total_requests": 18,
    "estimated_cost_usd": 0.35,
    "breakdown": [
      { "phase": "detection", "requests": 7, "input_tokens": 1200, "output_tokens": 3500, "estimated_cost_usd": 0.05 },
      { "phase": "token_audit", "requests": 11, "input_tokens": 3320, "output_tokens": 9300, "estimated_cost_usd": 0.30 }
    ]
  },
  "metrics": {
    "first_response_latency_ms": 1234,
    "tokens_per_second": 45.2
  }
}
```
</details>

<details>
<summary>Example: Running report (in progress)</summary>

```json
{
  "schema_version": "1.0.0",
  "id": "d4e5f6a7-b8c9-0123-def0-234567890123",
  "status": "running",
  "progress": {
    "current": 3,
    "total": 8,
    "percentage": 0.375,
    "current_step": "behavior"
  },
  "error": null,
  "timestamp": "2026-04-16T16:00:00Z",
  "detector": { "name": "CCTest", "version": "2.0.0" },
  "target": {
    "endpoint": "https://relay.example.com/v1",
    "provider": "anthropic",
    "model": { "requested": "claude-sonnet-4-20250514", "responded": "claude-sonnet-4-20250514" }
  },
  "verdict": null,
  "checks": [
    { "id": "example.check_1", "category": "fingerprint", "name": "Check 1", "status": "passed", "score": 15, "max_score": 15 },
    { "id": "example.check_2", "category": "protocol", "name": "Check 2", "status": "passed", "score": 20, "max_score": 20 }
  ],
  "cost": {
    "total_input_tokens": 650,
    "total_output_tokens": 1800,
    "total_requests": 3,
    "estimated_cost_usd": 0.02
  }
}
```
</details>

<details>
<summary>Example: Error report</summary>

```json
{
  "schema_version": "1.0.0",
  "id": "e5f6a7b8-c9d0-1234-ef01-345678901234",
  "status": "error",
  "progress": { "current": 5, "total": 8, "percentage": 0.625, "current_step": "verify" },
  "error": "Signature verification request failed (retried 3 times): connection timeout",
  "timestamp": "2026-04-16T17:00:00Z",
  "detector": { "name": "CCTest", "version": "2.0.0" },
  "target": {
    "endpoint": "https://unstable-relay.example.com/v1",
    "provider": "anthropic",
    "model": { "requested": "claude-sonnet-4-20250514" }
  },
  "verdict": null,
  "checks": [],
  "cost": { "total_input_tokens": 1100, "total_output_tokens": 3200, "total_requests": 5, "estimated_cost_usd": 0.04 }
}
```
</details>

---

## More Examples

See the [`examples/`](./examples) directory for complete JSON files.

## Documentation

- [Full Specification](./docs/specification.md) — Complete protocol and schema specification
- [Integration Guide](./docs/integration.md) — How to consume and produce reports

## Adopters

- [CCTest](https://cctest.ai) — The most professional Claude API detection platform

## Contributing

1. Fork the repository
2. Include example output in `examples/`
4. Submit a pull request

## License

[MIT](./LICENSE)
