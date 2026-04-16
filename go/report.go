// Go types for LDS (LLM Detection Schema) v1.
//
// See: https://github.com/qyinter/LDS-API
package llmdetect

import "encoding/json"

// ─── Enums ───

type ReportStatus string

const (
	StatusPending   ReportStatus = "pending"
	StatusRunning   ReportStatus = "running"
	StatusCompleted ReportStatus = "completed"
	StatusError     ReportStatus = "error"
)

type VerdictResult string

const (
	VerdictAuthentic         VerdictResult = "authentic"
	VerdictAuthenticDegraded VerdictResult = "authentic_degraded"
	VerdictThirdParty        VerdictResult = "third_party"
	VerdictSuspicious        VerdictResult = "suspicious"
	VerdictCounterfeit       VerdictResult = "counterfeit"
	VerdictInconclusive      VerdictResult = "inconclusive"
)

type CheckStatus string

const (
	CheckPassed  CheckStatus = "passed"
	CheckFailed  CheckStatus = "failed"
	CheckSkipped CheckStatus = "skipped"
	CheckError   CheckStatus = "error"
)

type CheckCategory string

const (
	CategoryFingerprint CheckCategory = "fingerprint"
	CategoryProtocol    CheckCategory = "protocol"
	CategorySignature   CheckCategory = "signature"
	CategoryCapability  CheckCategory = "capability"
	CategoryBehavior    CheckCategory = "behavior"
	CategoryUsage       CheckCategory = "usage"
)

type AnomalyType string

const (
	AnomalyTokenInflation  AnomalyType = "token_inflation"
	AnomalyTokenDeflation  AnomalyType = "token_deflation"
	AnomalyCacheAnomaly    AnomalyType = "cache_anomaly"
	AnomalyCostMismatch    AnomalyType = "cost_mismatch"
	AnomalyMissingUsage    AnomalyType = "missing_usage"
	AnomalyOther           AnomalyType = "other"
)

type AnomalySeverity string

const (
	SeverityInfo     AnomalySeverity = "info"
	SeverityWarning  AnomalySeverity = "warning"
	SeverityCritical AnomalySeverity = "critical"
)

// ─── Report ───

// DetectionReport is the top-level response covering the full task lifecycle.
type DetectionReport struct {
	SchemaVersion string       `json:"schema_version"`
	ID            string       `json:"id"`
	Status        ReportStatus `json:"status"`
	Progress      *Progress    `json:"progress,omitempty"`
	Error         *string      `json:"error,omitempty"`
	Timestamp     string       `json:"timestamp"`
	Detector      Detector     `json:"detector"`
	Target        Target       `json:"target"`
	Verdict       *Verdict     `json:"verdict,omitempty"`
	Checks        []Check      `json:"checks,omitempty"`
	Cost          *Cost        `json:"cost,omitempty"`
	Metrics       *Metrics     `json:"metrics,omitempty"`
	TokenAudit    *TokenAudit  `json:"token_audit,omitempty"`
}

type Progress struct {
	Current     int     `json:"current"`
	Total       int     `json:"total"`
	Percentage  float64 `json:"percentage"`
	CurrentStep string  `json:"current_step"`
}

type Detector struct {
	Name     string `json:"name"`
	Version  string `json:"version"`
	Homepage string `json:"homepage,omitempty"`
}

type Target struct {
	Endpoint string      `json:"endpoint"`
	Provider string      `json:"provider"`
	Model    TargetModel `json:"model"`
}

type TargetModel struct {
	Requested string  `json:"requested"`
	Responded *string `json:"responded,omitempty"`
}

type Verdict struct {
	Result     VerdictResult `json:"result"`
	Confidence float64       `json:"confidence"`
	Score      Score         `json:"score"`
	Channel    *string       `json:"channel,omitempty"`
	Summary    string        `json:"summary,omitempty"`
}

type Score struct {
	Total float64 `json:"total"`
	Max   float64 `json:"max"`
}

// ─── Check ───

type Check struct {
	ID       string          `json:"id"`
	Category CheckCategory   `json:"category"`
	Name     string          `json:"name"`
	Status   CheckStatus     `json:"status"`
	Score    float64         `json:"score"`
	MaxScore float64         `json:"max_score"`
	Message  *string         `json:"message,omitempty"`
	Details  json.RawMessage `json:"details,omitempty"`
}

// ─── Cost ───

type Cost struct {
	TotalInputTokens         int              `json:"total_input_tokens"`
	TotalOutputTokens        int              `json:"total_output_tokens"`
	TotalCacheCreationTokens int              `json:"total_cache_creation_tokens,omitempty"`
	TotalCacheReadTokens     int              `json:"total_cache_read_tokens,omitempty"`
	TotalRequests            int              `json:"total_requests"`
	EstimatedCostUSD         *float64         `json:"estimated_cost_usd,omitempty"`
	Breakdown                []CostBreakdown  `json:"breakdown,omitempty"`
}

type CostBreakdown struct {
	Phase                string   `json:"phase"`
	Requests             int      `json:"requests"`
	InputTokens          int      `json:"input_tokens"`
	OutputTokens         int      `json:"output_tokens"`
	CacheCreationTokens  int      `json:"cache_creation_tokens,omitempty"`
	CacheReadTokens      int      `json:"cache_read_tokens,omitempty"`
	EstimatedCostUSD     *float64 `json:"estimated_cost_usd,omitempty"`
}

// ─── Metrics ───

type Metrics struct {
	FirstResponseLatencyMs float64 `json:"first_response_latency_ms,omitempty"`
	TokensPerSecond        float64 `json:"tokens_per_second,omitempty"`
}

// ─── Token Audit ───

type TokenAudit struct {
	Enabled        bool               `json:"enabled"`
	Rounds         int                `json:"rounds"`
	TotalCostUSD   float64            `json:"total_cost_usd"`
	BaselineCostUSD float64           `json:"baseline_cost_usd"`
	Ratio          float64            `json:"ratio"`
	CacheHitRate   *float64           `json:"cache_hit_rate,omitempty"`
	Anomalies      []TokenAuditAnomaly `json:"anomalies"`
	Rows           []TokenAuditRow    `json:"rows"`
}

type TokenAuditAnomaly struct {
	Type     AnomalyType     `json:"type"`
	Severity AnomalySeverity `json:"severity,omitempty"`
	Message  string          `json:"message"`
	Round    *int            `json:"round,omitempty"`
}

type TokenAuditRow struct {
	Round               int      `json:"round"`
	InputTokens         int      `json:"input_tokens"`
	OutputTokens        int      `json:"output_tokens"`
	CacheCreationTokens int      `json:"cache_creation_tokens,omitempty"`
	CacheReadTokens     int      `json:"cache_read_tokens,omitempty"`
	CostUSD             float64  `json:"cost_usd,omitempty"`
	BaselineCostUSD     float64  `json:"baseline_cost_usd,omitempty"`
	Ratio               float64  `json:"ratio,omitempty"`
}
