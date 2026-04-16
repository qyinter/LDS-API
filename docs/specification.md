# LDS (LLM Detection Schema) Specification v1.0.0

## Overview

LDS (LLM Detection Schema) defines a universal, provider-agnostic protocol for LLM API endpoint detection and verification. It standardizes the request format, submission response, and detection report across all detection platforms, enabling third-party tools to integrate with a single protocol.

## Design Principles

1. **Provider-agnostic** — Works for any LLM (Claude, GPT, Gemini, Deepseek, etc.)
2. **Platform-agnostic** — Any detection platform can produce conformant reports
3. **Extensible** — New check types can be added without breaking existing consumers
4. **Versioned** — Schema versions follow semver; consumers check major version for compatibility
5. **Self-describing** — Each check carries its own metadata; unknown checks can be safely skipped

## Protocol Flow

```
┌──────────────────────────────────────────────────────────────┐
│  Step 1: Submit Detection Task                               │
│                                                              │
│  POST /check                                                 │
│  Body:     request.schema.json                               │
│  Returns:  accepted.schema.json  { id, status, ... }  │
├──────────────────────────────────────────────────────────────┤
│  Step 2: Poll for Results                                    │
│                                                              │
│  GET /check/{id}                                             │
│  Returns:  report.schema.json                                │
│                                                              │
│  Status lifecycle:                                           │
│    pending → running → completed                             │
│                  └───→ error                                  │
│                                                              │
│  Poll until status is "completed" or "error".                │
└──────────────────────────────────────────────────────────────┘
```

## Schema Files

| File | Purpose |
|------|---------|
| [`request.schema.json`](../schema/v1/request.schema.json) | Detection task submission input |
| [`accepted.schema.json`](../schema/v1/accepted.schema.json) | Response after successful submission |
| [`report.schema.json`](../schema/v1/report.schema.json) | Detection report (full lifecycle) |
| [`check.schema.json`](../schema/v1/check.schema.json) | Individual check result (referenced by report) |
| [`token_audit.schema.json`](../schema/v1/token_audit.schema.json) | Token audit result (referenced by report) |

---

## 1. Request (`request.schema.json`)

Submitted via `POST /check` to start a detection task.

### Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `endpoint` | string (URI) | Yes | API endpoint URL to test |
| `api_key` | string | Yes | API key (MUST NOT be stored by the platform) |
| `model` | string | Yes | Target model identifier |
| `provider` | string | No | LLM provider (e.g., `anthropic`, `openai`). Auto-inferred if omitted |
| `options` | object | No | Detection configuration |
| `callback` | object | No | Webhook callback configuration |

### Options

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `options.token_audit` | boolean | `false` | Enable token usage auditing (increases cost) |
| `options.checks` | string[] | all | Specific check IDs to run |
| `options.timeout_ms` | integer | `60000` | Per-step timeout (1000–300000 ms) |
| `options.locale` | string | — | Locale for human-readable messages |

### Callback

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `callback.url` | string (URI) | Yes | Webhook URL to receive the report |
| `callback.headers` | object | No | Custom headers for the callback request |
| `callback.trigger` | object | No | Conditions for when to fire (all conditions are AND-ed) |

### Callback Trigger Conditions

| Field | Type | Description |
|-------|------|-------------|
| `trigger.on_status` | string[] | Fire only when status matches (e.g., `["completed", "error"]`) |
| `trigger.on_verdict` | string[] | Fire only when verdict matches (e.g., `["counterfeit", "suspicious"]`) |
| `trigger.score_below` | number | Fire only when score < threshold |
| `trigger.score_above` | number | Fire only when score > threshold |

If `trigger` is omitted, the callback fires on every completion/error.

### Example

```json
{
  "endpoint": "https://relay.example.com/v1",
  "api_key": "sk-ant-xxxxx",
  "model": "claude-sonnet-4-20250514",
  "options": {
    "token_audit": true,
    "locale": "zh"
  },
  "callback": {
    "url": "https://dashboard.example.com/webhook",
    "trigger": {
      "on_verdict": ["counterfeit", "suspicious"],
      "score_below": 70
    }
  }
}
```

---

## 2. Submit Response (`accepted.schema.json`)

Returned by `POST /check` after the task is accepted.

### Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string (UUID) | Yes | Task ID for polling |
| `status` | string | Yes | Always `"pending"` |
| `query_url` | string (URI) | No | Full URL to poll for the report |

### Example

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "status": "pending",
  "query_url": "https://cctest.ai/api/check/550e8400-e29b-41d4-a716-446655440000"
}
```

---

## 3. Detection Report (`report.schema.json`)

Returned by `GET /check/{id}`. Covers the full task lifecycle — the same schema is used for all states.

### Top-Level Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `schema_version` | string | Yes | Schema version (semver) |
| `id` | string (UUID) | Yes | Report identifier |
| `status` | string | Yes | `pending` / `running` / `completed` / `error` |
| `progress` | object \| null | No | Progress info (present when `running`) |
| `error` | string \| null | No | Error message (present when `error`) |
| `timestamp` | string (ISO 8601) | Yes | Creation time (running) or completion time (completed) |
| `detector` | object | Yes | Detection platform info |
| `target` | object | Yes | What was tested |
| `verdict` | object \| null | No | Overall conclusion (present when `completed`) |
| `checks` | array | No | Check results (partial when `running`, full when `completed`) |
| `cost` | object \| null | No | Resource consumption (cumulative) |
| `metrics` | object | No | Performance snapshot |
| `token_audit` | object | No | Token audit results (when enabled and `completed`) |

### Status Lifecycle

```
pending ──→ running ──→ completed
                └────→ error
```

| Status | What to expect |
|--------|----------------|
| `pending` | Only `id`, `status`, `timestamp`, `detector`, `target` are populated |
| `running` | `progress` is populated; `checks` and `cost` contain partial data so far |
| `completed` | All fields populated; `verdict` contains the final conclusion |
| `error` | `error` contains the failure message; `checks`/`cost` contain data up to the failure point |

### Progress

| Field | Type | Description |
|-------|------|-------------|
| `progress.current` | integer | Current step number |
| `progress.total` | integer | Total steps in this run |
| `progress.percentage` | number | 0.0 to 1.0 |
| `progress.current_step` | string | Step identifier (e.g., `"tag"`, `"signature"`, `"token_audit"`) |

### Detector

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `detector.name` | string | Yes | Platform name (e.g., `"CCTest"`) |
| `detector.version` | string | Yes | Platform version |
| `detector.homepage` | string (URI) | No | Platform URL |

### Target

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `target.endpoint` | string (URI) | Yes | Tested API endpoint |
| `target.provider` | string | Yes | Declared provider (e.g., `"anthropic"`) |
| `target.model.requested` | string | Yes | Model ID sent in request |
| `target.model.responded` | string \| null | No | Model ID from API response |

---

## 4. Verdict

Present when `status` is `"completed"`.

### Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `result` | string (enum) | Yes | Detection verdict |
| `confidence` | number | Yes | 0.0 to 1.0 |
| `score.total` | number | Yes | Total score achieved |
| `score.max` | number | Yes | Maximum possible score |
| `channel` | string \| null | No | Detected upstream channel |
| `summary` | string | No | Human-readable summary |

### Verdict Values

| Value | Description | Example |
|-------|-------------|---------|
| `authentic` | Genuine, from official source | Official Claude Console |
| `authentic_degraded` | Genuine but with structural issues | Claude with missing SSE events |
| `third_party` | Real model via non-official channel | Claude via AWS Bedrock relay |
| `suspicious` | Signs of tampering or reverse-proxy | Reversed from Kiro/Windsurf |
| `counterfeit` | Definitely not the claimed model | GLM pretending to be Claude |
| `inconclusive` | Insufficient data to determine | API returned errors |

### Verdict Mapping Guide

Detection platforms should map their internal verdicts. Example from CCTest:

| CCTest | Schema |
|--------|--------|
| `official` | `authentic` |
| `official_flawed` | `authentic_degraded` |
| `unofficial` | `third_party` |
| `reversed` | `suspicious` |
| `not_claude` | `counterfeit` |

### Confidence Guidelines

- **1.0** — Deterministic (e.g., fingerprint check)
- **0.8–0.99** — High confidence, multiple signals agree
- **0.5–0.79** — Moderate confidence, some ambiguity
- **< 0.5** — Low confidence, consider `inconclusive`

### Channel Values

| Value | Description |
|-------|-------------|
| `anthropic`, `openai`, `google` | Official provider API |
| `aws-bedrock` | AWS Bedrock |
| `azure` | Azure OpenAI / Azure AI |
| `vertex` | Google Vertex AI |
| `subscription` | Subscription service (e.g., Claude Max) |
| `reverse-proxy` | Reversed from another platform |
| `null` | Not determinable |

---

## 5. Checks (`check.schema.json`)

Checks are the core extensibility mechanism. Each check is a self-contained result.

### Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string | Yes | Dot-notation ID (e.g., `fingerprint.example_check`) |
| `category` | string (enum) | Yes | `fingerprint` / `protocol` / `signature` / `capability` / `behavior` / `usage` |
| `name` | string | Yes | Human-readable name |
| `status` | string (enum) | Yes | `passed` / `failed` / `skipped` / `error` |
| `score` | number | Yes | Points awarded |
| `max_score` | number | Yes | Maximum possible points |
| `message` | string \| null | No | Explanation (e.g., failure reason) |
| `details` | object | No | Check-specific data (schema varies by ID) |

### Check ID Convention

Format: `<category>.<check_name>`

- Category: `fingerprint`, `protocol`, `signature`, `capability`, `behavior`, `usage`
- Check name: lowercase `snake_case`
- Regex: `^[a-z][a-z0-9]*\.[a-z][a-z0-9_]*$`

### Check Categories

| Category | Description |
|----------|-------------|
| `fingerprint` | Model identity fingerprinting |
| `protocol` | API protocol compliance |
| `signature` | Cryptographic verification |
| `capability` | Feature support testing |
| `behavior` | Behavioral verification |
| `usage` | Token/cost analysis |

### Scoring Rules

- `score`: 0 to `max_score`, partial scores allowed
- Sum of all `max_score` values should equal `verdict.score.max`
- Consumers MUST treat `details` as opaque for unknown check IDs

### Example

```json
{
  "id": "fingerprint.example_check",
  "category": "fingerprint",
  "name": "Example Check",
  "status": "passed",
  "score": 15,
  "max_score": 15,
  "message": null,
  "details": {}
}
```

---

## 6. Cost

Tracks total resource consumption. Cumulative when `running`, final when `completed`.

### Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `total_input_tokens` | integer | Yes | Total input tokens across all requests |
| `total_output_tokens` | integer | Yes | Total output tokens across all requests |
| `total_cache_creation_tokens` | integer | No | Cache creation tokens |
| `total_cache_read_tokens` | integer | No | Cache read tokens |
| `total_requests` | integer | Yes | Total API requests made |
| `estimated_cost_usd` | number \| null | No | Estimated total cost in USD |
| `breakdown` | array | No | Per-phase cost breakdown |

### Breakdown Phase

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `phase` | string | Yes | Phase identifier (e.g., `"detection"`, `"token_audit"`) |
| `requests` | integer | Yes | Requests in this phase |
| `input_tokens` | integer | Yes | Input tokens in this phase |
| `output_tokens` | integer | Yes | Output tokens in this phase |
| `cache_creation_tokens` | integer | No | Cache creation tokens |
| `cache_read_tokens` | integer | No | Cache read tokens |
| `estimated_cost_usd` | number \| null | No | Cost for this phase |

### Example

```json
{
  "total_input_tokens": 4520,
  "total_output_tokens": 12800,
  "total_cache_creation_tokens": 800,
  "total_cache_read_tokens": 3200,
  "total_requests": 18,
  "estimated_cost_usd": 0.35,
  "breakdown": [
    { "phase": "detection", "requests": 7, "input_tokens": 1200, "output_tokens": 3500, "estimated_cost_usd": 0.05 },
    { "phase": "token_audit", "requests": 11, "input_tokens": 3320, "output_tokens": 9300, "estimated_cost_usd": 0.30 }
  ]
}
```

---

## 7. Metrics

Performance snapshot from the first detection request.

| Field | Type | Description |
|-------|------|-------------|
| `first_response_latency_ms` | number | Time to first response (ms) |
| `tokens_per_second` | number | Output token generation speed |

---

## 8. Token Audit (`token_audit.schema.json`)

Optional deep analysis of token usage honesty. Present only when `options.token_audit` was `true` and the task completed.

### Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `enabled` | boolean | Yes | Whether auditing was performed |
| `rounds` | integer | Yes | Number of audit rounds |
| `total_cost_usd` | number | Yes | Actual total cost |
| `baseline_cost_usd` | number | Yes | Expected cost per official pricing |
| `ratio` | number | Yes | actual / baseline (1.0 = honest, >1.2 = suspicious) |
| `cache_hit_rate` | number \| null | No | Cache utilization (0.0 to 1.0) |
| `anomalies` | array | Yes | Detected issues |
| `rows` | array | Yes | Per-round detailed data |

### Anomaly Types

| Type | Description |
|------|-------------|
| `token_inflation` | API reports more tokens than expected |
| `token_deflation` | API reports fewer tokens than expected |
| `cache_anomaly` | Unexpected cache behavior |
| `cost_mismatch` | Reported cost doesn't match token counts |
| `missing_usage` | Usage data missing from response |
| `other` | Platform-specific anomaly |

### Anomaly Severity

| Severity | Description |
|----------|-------------|
| `info` | Informational, not necessarily a problem |
| `warning` | Worth investigating |
| `critical` | Strong indicator of manipulation |

---

## Language Bindings

Type definitions are provided for multiple languages:

| Language | Path | Description |
|----------|------|-------------|
| TypeScript/JavaScript | [`js/index.d.ts`](../js/index.d.ts) | Full type definitions |
| Go | [`go/report.go`](../go/report.go), [`go/request.go`](../go/request.go) | Struct definitions with JSON tags |
| Rust | [`rust/report.rs`](../rust/report.rs), [`rust/request.rs`](../rust/request.rs) | Serde-compatible structs |

---

## Versioning

This schema follows [Semantic Versioning](https://semver.org/):

- **Major** — Breaking changes
- **Minor** — Backward-compatible additions
- **Patch** — Documentation/fix changes

Consumers should check `schema_version` and handle major version mismatches gracefully.
