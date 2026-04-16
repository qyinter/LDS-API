/** Report status enum */
export type ReportStatus = "pending" | "running" | "completed" | "error";

/** Detection progress (present when status is 'running') */
export interface Progress {
  current: number;
  total: number;
  percentage: number;
  current_step: string;
}

/** Verdict result enum */
export type VerdictResult =
  | "authentic"
  | "authentic_degraded"
  | "third_party"
  | "suspicious"
  | "counterfeit"
  | "inconclusive";

/** Check status enum */
export type CheckStatus = "passed" | "failed" | "skipped" | "error";

/** Check category enum */
export type CheckCategory =
  | "fingerprint"
  | "protocol"
  | "signature"
  | "capability"
  | "behavior"
  | "usage";

/** Token audit anomaly type */
export type AnomalyType =
  | "token_inflation"
  | "token_deflation"
  | "cache_anomaly"
  | "cost_mismatch"
  | "missing_usage"
  | "other";

/** Anomaly severity */
export type AnomalySeverity = "info" | "warning" | "critical";

/** Detection platform information */
export interface Detector {
  name: string;
  version: string;
  homepage?: string;
}

/** Target endpoint and model information */
export interface Target {
  endpoint: string;
  provider: string;
  model: {
    requested: string;
    responded: string | null;
  };
}

/** Score breakdown */
export interface Score {
  total: number;
  max: number;
}

/** Overall detection verdict */
export interface Verdict {
  result: VerdictResult;
  confidence: number;
  score: Score;
  channel?: string | null;
  summary?: string;
}

/** Individual detection check result */
export interface DetectionCheck {
  id: string;
  category: CheckCategory;
  name: string;
  status: CheckStatus;
  score: number;
  max_score: number;
  message?: string | null;
  details?: Record<string, unknown>;
}

/** Cost breakdown by phase */
export interface CostBreakdown {
  phase: string;
  requests: number;
  input_tokens: number;
  output_tokens: number;
  cache_creation_tokens?: number;
  cache_read_tokens?: number;
  estimated_cost_usd?: number | null;
}

/** Total resource consumption */
export interface Cost {
  total_input_tokens: number;
  total_output_tokens: number;
  total_cache_creation_tokens?: number;
  total_cache_read_tokens?: number;
  total_requests: number;
  estimated_cost_usd?: number | null;
  breakdown?: CostBreakdown[];
}

/** Performance metrics */
export interface Metrics {
  first_response_latency_ms?: number;
  tokens_per_second?: number;
}

/** Token audit anomaly */
export interface TokenAuditAnomaly {
  type: AnomalyType;
  severity?: AnomalySeverity;
  message: string;
  round?: number | null;
}

/** Token audit per-round data */
export interface TokenAuditRow {
  round: number;
  input_tokens: number;
  output_tokens: number;
  cache_creation_tokens?: number;
  cache_read_tokens?: number;
  cost_usd?: number;
  baseline_cost_usd?: number;
  ratio?: number;
}

/** Token usage audit results */
export interface TokenAudit {
  enabled: boolean;
  rounds: number;
  total_cost_usd: number;
  baseline_cost_usd: number;
  ratio: number;
  cache_hit_rate?: number | null;
  anomalies: TokenAuditAnomaly[];
  rows: TokenAuditRow[];
}

/** Complete detection report (covers full lifecycle) */
export interface DetectionReport {
  schema_version: string;
  id: string;
  status: ReportStatus;
  progress?: Progress | null;
  error?: string | null;
  timestamp: string;
  detector: Detector;
  target: Target;
  verdict: Verdict | null;
  checks: DetectionCheck[];
  cost: Cost | null;
  metrics?: Metrics;
  token_audit?: TokenAudit;
}

// ─── Request Types ───

/** Callback trigger conditions (AND logic) */
export interface CallbackTrigger {
  on_status?: ("completed" | "error")[];
  on_verdict?: VerdictResult[];
  score_below?: number;
  score_above?: number;
}

/** Webhook callback configuration */
export interface Callback {
  url: string;
  headers?: Record<string, string>;
  trigger?: CallbackTrigger;
}

/** Detection request options */
export interface DetectionOptions {
  token_audit?: boolean;
  checks?: string[];
  timeout_ms?: number;
  locale?: string;
}

/** Detection request */
export interface DetectionRequest {
  endpoint: string;
  api_key: string;
  model: string;
  provider?: string;
  options?: DetectionOptions;
  callback?: Callback;
}

/** Response returned when a detection task is submitted */
export interface SubmitResponse {
  id: string;
  status: "pending";
  query_url?: string;
}
