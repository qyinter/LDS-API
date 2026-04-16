package llmdetect

// ─── Request ───

// DetectionRequest is the standard input for submitting a detection task.
type DetectionRequest struct {
	Endpoint string           `json:"endpoint"`
	APIKey   string           `json:"api_key"`
	Model    string           `json:"model"`
	Provider string           `json:"provider,omitempty"`
	Options  *DetectionOptions `json:"options,omitempty"`
	Callback *Callback        `json:"callback,omitempty"`
}

type DetectionOptions struct {
	TokenAudit bool     `json:"token_audit,omitempty"`
	Checks     []string `json:"checks,omitempty"`
	TimeoutMs  int      `json:"timeout_ms,omitempty"`
	Locale     string   `json:"locale,omitempty"`
}

type Callback struct {
	URL     string            `json:"url"`
	Headers map[string]string `json:"headers,omitempty"`
	Trigger *CallbackTrigger  `json:"trigger,omitempty"`
}

type CallbackTrigger struct {
	OnStatus  []ReportStatus  `json:"on_status,omitempty"`
	OnVerdict []VerdictResult `json:"on_verdict,omitempty"`
	ScoreBelow *float64       `json:"score_below,omitempty"`
	ScoreAbove *float64       `json:"score_above,omitempty"`
}

// ─── Submit Response ───

// SubmitResponse is returned when a detection task is successfully submitted.
type SubmitResponse struct {
	ID       string `json:"id"`
	Status   string `json:"status"`
	QueryURL string `json:"query_url,omitempty"`
}
