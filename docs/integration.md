# Integration Guide

This guide explains how to integrate with detection platforms that implement LDS (LLM Detection Schema).

## For Consumers (Relay Dashboards, Monitoring Tools)

### Step 1: Submit a Detection Request

Call the detection platform's API to start a check:

```bash
# Example: CCTest API
curl -X POST https://cctest.ai/api/check \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://your-relay.example.com",
    "apiKey": "sk-ant-xxxxx",
    "model": "claude-sonnet-4-20250514",
    "checkTokenUsage": true,
    "locale": "en"
  }'
```

Response:
```json
{ "taskId": "550e8400-e29b-41d4-a716-446655440000" }
```

### Step 2: Poll for Results

```bash
curl https://cctest.ai/api/check/550e8400-e29b-41d4-a716-446655440000
```

The response follows the platform's internal format during execution. Once complete, request the standardized report:

```bash
# Request LDS format (when supported)
curl https://cctest.ai/api/check/550e8400-e29b-41d4-a716-446655440000?format=lds
```

### Step 3: Parse the Report

```typescript
import type { DetectionReport } from 'llm-detect-schema';

const report: DetectionReport = await response.json();

// Check verdict
if (report.verdict.result === 'authentic') {
  console.log('Official model confirmed!');
} else if (report.verdict.result === 'counterfeit') {
  console.log('WARNING: Counterfeit detected!');
}

// Display total score
const { total, max } = report.verdict.score;
console.log(`Score: ${total}/${max}`);

// Display cost
console.log(`Total cost: $${report.cost.estimated_cost_usd}`);
console.log(`Requests made: ${report.cost.total_requests}`);
console.log(`Tokens used: ${report.cost.total_input_tokens} in / ${report.cost.total_output_tokens} out`);

// Iterate checks
for (const check of report.checks) {
  const icon = check.status === 'passed' ? 'PASS' :
               check.status === 'failed' ? 'FAIL' :
               check.status === 'skipped' ? 'SKIP' : 'ERR';
  console.log(`[${icon}] ${check.name}: ${check.score}/${check.max_score}`);
}

// Token audit (if available)
if (report.token_audit?.enabled) {
  console.log(`Token ratio: ${report.token_audit.ratio}x`);
  if (report.token_audit.ratio > 1.2) {
    console.log('WARNING: Possible token inflation!');
  }
}
```

### Handling Unknown Checks

Your code should gracefully handle checks it doesn't recognize:

```typescript
for (const check of report.checks) {
  switch (check.id) {
    case 'fingerprint.some_check':
      renderFingerprintCheck(check);
      break;
    case 'protocol.some_check':
      renderProtocolCheck(check);
      break;
    default:
      // Unknown check — render generically
      renderGenericCheck(check);
      break;
  }
}
```

### Validating Reports

Use the JSON Schema to validate incoming reports:

```typescript
import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import reportSchema from 'llm-detect-schema/schema/v1/report.schema.json';
import checkSchema from 'llm-detect-schema/schema/v1/check.schema.json';
import tokenAuditSchema from 'llm-detect-schema/schema/v1/token_audit.schema.json';

const ajv = new Ajv();
addFormats(ajv);

ajv.addSchema(checkSchema);
ajv.addSchema(tokenAuditSchema);
const validate = ajv.compile(reportSchema);

const isValid = validate(report);
if (!isValid) {
  console.error('Invalid report:', validate.errors);
}
```

## For Detection Platforms (Producers)

### Implementing the Schema

To make your detection platform compatible:

1. **Map your verdicts** to the standard `verdict.result` enum
2. **Assign check IDs** using the dot-notation convention
3. **Calculate costs** and include them in the `cost` object
5. **Use extensions** for platform-specific data

### Verdict Mapping Example

```typescript
function mapVerdict(internal: string): string {
  const mapping: Record<string, string> = {
    // CCTest
    'official': 'authentic',
    'official_flawed': 'authentic_degraded',
    'unofficial': 'third_party',
    'reversed': 'suspicious',
    'not_claude': 'counterfeit',

    // Your platform
    'genuine': 'authentic',
    'modified': 'authentic_degraded',
    'proxy': 'third_party',
    'tampered': 'suspicious',
    'fake': 'counterfeit',
  };
  return mapping[internal] || 'inconclusive';
}
```

### Confidence Calculation

A simple formula based on check pass rate:

```typescript
function calculateConfidence(checks: Check[]): number {
  const executed = checks.filter(c => c.status !== 'skipped');
  if (executed.length === 0) return 0;

  const totalScore = executed.reduce((sum, c) => sum + c.score, 0);
  const maxScore = executed.reduce((sum, c) => sum + c.max_score, 0);

  return maxScore > 0 ? Math.round((totalScore / maxScore) * 100) / 100 : 0;
}
```

### Cost Tracking

Track token usage per request and aggregate:

```typescript
interface RequestCost {
  input_tokens: number;
  output_tokens: number;
  cache_creation_tokens?: number;
  cache_read_tokens?: number;
}

function aggregateCost(
  requests: { phase: string; cost: RequestCost }[]
): Cost {
  const phases = new Map<string, { requests: number; cost: RequestCost }>();

  for (const req of requests) {
    const existing = phases.get(req.phase) || {
      requests: 0,
      cost: { input_tokens: 0, output_tokens: 0, cache_creation_tokens: 0, cache_read_tokens: 0 }
    };
    existing.requests++;
    existing.cost.input_tokens += req.cost.input_tokens;
    existing.cost.output_tokens += req.cost.output_tokens;
    existing.cost.cache_creation_tokens! += req.cost.cache_creation_tokens || 0;
    existing.cost.cache_read_tokens! += req.cost.cache_read_tokens || 0;
    phases.set(req.phase, existing);
  }

  return {
    total_input_tokens: [...phases.values()].reduce((s, p) => s + p.cost.input_tokens, 0),
    total_output_tokens: [...phases.values()].reduce((s, p) => s + p.cost.output_tokens, 0),
    total_requests: requests.length,
    estimated_cost_usd: null,  // calculate based on your pricing
    breakdown: [...phases.entries()].map(([phase, data]) => ({
      phase,
      requests: data.requests,
      input_tokens: data.cost.input_tokens,
      output_tokens: data.cost.output_tokens,
    })),
  };
}
```

## TypeScript Types

Install the schema package for type definitions:

```bash
npm install llm-detect-schema
```

```typescript
import type {
  DetectionReport,
  DetectionCheck,
  Verdict,
  TokenAudit,
  Cost,
} from 'llm-detect-schema';
```

## Version Compatibility

Always check `schema_version` before parsing:

```typescript
const [major] = report.schema_version.split('.').map(Number);
if (major !== 1) {
  console.warn(`Unsupported schema version: ${report.schema_version}`);
  // Handle gracefully — don't crash
}
```
