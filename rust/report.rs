// LDS (LLM Detection Schema) v1 — Rust types
//
// See: https://github.com/qyinter/LDS-API

use serde::{Deserialize, Serialize};
use std::collections::HashMap;

// ─── Enums ───

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "snake_case")]
pub enum ReportStatus {
    Pending,
    Running,
    Completed,
    Error,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "snake_case")]
pub enum VerdictResult {
    Authentic,
    AuthenticDegraded,
    ThirdParty,
    Suspicious,
    Counterfeit,
    Inconclusive,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "snake_case")]
pub enum CheckStatus {
    Passed,
    Failed,
    Skipped,
    Error,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "snake_case")]
pub enum CheckCategory {
    Fingerprint,
    Protocol,
    Signature,
    Capability,
    Behavior,
    Usage,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "snake_case")]
pub enum AnomalyType {
    TokenInflation,
    TokenDeflation,
    CacheAnomaly,
    CostMismatch,
    MissingUsage,
    Other,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "snake_case")]
pub enum AnomalySeverity {
    Info,
    Warning,
    Critical,
}

// ─── Report ───

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DetectionReport {
    pub schema_version: String,
    pub id: String,
    pub status: ReportStatus,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub progress: Option<Progress>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub error: Option<String>,
    pub timestamp: String,
    pub detector: Detector,
    pub target: Target,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub verdict: Option<Verdict>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub checks: Option<Vec<Check>>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub cost: Option<Cost>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub metrics: Option<Metrics>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub token_audit: Option<TokenAudit>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Progress {
    pub current: i32,
    pub total: i32,
    pub percentage: f64,
    pub current_step: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Detector {
    pub name: String,
    pub version: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub homepage: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Target {
    pub endpoint: String,
    pub provider: String,
    pub model: TargetModel,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TargetModel {
    pub requested: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub responded: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Verdict {
    pub result: VerdictResult,
    pub confidence: f64,
    pub score: Score,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub channel: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub summary: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Score {
    pub total: f64,
    pub max: f64,
}

// ─── Check ───

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Check {
    pub id: String,
    pub category: CheckCategory,
    pub name: String,
    pub status: CheckStatus,
    pub score: f64,
    pub max_score: f64,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub message: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub details: Option<serde_json::Value>,
}

// ─── Cost ───

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Cost {
    pub total_input_tokens: i64,
    pub total_output_tokens: i64,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub total_cache_creation_tokens: Option<i64>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub total_cache_read_tokens: Option<i64>,
    pub total_requests: i64,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub estimated_cost_usd: Option<f64>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub breakdown: Option<Vec<CostBreakdown>>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CostBreakdown {
    pub phase: String,
    pub requests: i64,
    pub input_tokens: i64,
    pub output_tokens: i64,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub cache_creation_tokens: Option<i64>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub cache_read_tokens: Option<i64>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub estimated_cost_usd: Option<f64>,
}

// ─── Metrics ───

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Metrics {
    #[serde(skip_serializing_if = "Option::is_none")]
    pub first_response_latency_ms: Option<f64>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub tokens_per_second: Option<f64>,
}

// ─── Token Audit ───

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TokenAudit {
    pub enabled: bool,
    pub rounds: i32,
    pub total_cost_usd: f64,
    pub baseline_cost_usd: f64,
    pub ratio: f64,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub cache_hit_rate: Option<f64>,
    pub anomalies: Vec<TokenAuditAnomaly>,
    pub rows: Vec<TokenAuditRow>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TokenAuditAnomaly {
    #[serde(rename = "type")]
    pub anomaly_type: AnomalyType,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub severity: Option<AnomalySeverity>,
    pub message: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub round: Option<i32>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TokenAuditRow {
    pub round: i32,
    pub input_tokens: i64,
    pub output_tokens: i64,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub cache_creation_tokens: Option<i64>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub cache_read_tokens: Option<i64>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub cost_usd: Option<f64>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub baseline_cost_usd: Option<f64>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub ratio: Option<f64>,
}
