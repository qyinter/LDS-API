use serde::{Deserialize, Serialize};
use std::collections::HashMap;

use crate::{ReportStatus, VerdictResult};

// ─── Request ───

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DetectionRequest {
    pub endpoint: String,
    pub api_key: String,
    pub model: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub provider: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub options: Option<DetectionOptions>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub callback: Option<Callback>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DetectionOptions {
    #[serde(skip_serializing_if = "Option::is_none")]
    pub token_audit: Option<bool>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub checks: Option<Vec<String>>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub timeout_ms: Option<i32>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub locale: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Callback {
    pub url: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub headers: Option<HashMap<String, String>>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub trigger: Option<CallbackTrigger>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CallbackTrigger {
    #[serde(skip_serializing_if = "Option::is_none")]
    pub on_status: Option<Vec<ReportStatus>>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub on_verdict: Option<Vec<VerdictResult>>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub score_below: Option<f64>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub score_above: Option<f64>,
}

// ─── Submit Response ───

/// Returned when a detection task is successfully submitted.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SubmitResponse {
    pub id: String,
    pub status: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub query_url: Option<String>,
}
