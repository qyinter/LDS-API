# LDS-API

**LDS**（LLM Detection Schema）— 通用的、不限模型厂商的 LLM API 端点检测与验证协议。

## 为什么需要这个？

LLM 中转站生态中有多个检测平台，每家的输出格式各不相同。第三方工具（中转站面板、监控系统、仪表盘）需要为每个平台写一套适配器。

**LDS** 定义了一套统一的开放标准，所有检测平台都可以采用，消费方只需一次对接。

## 协议流程

```
┌────────────────────────────────────────────────────────────┐
│  1. POST /check                                            │
│     请求体:  request.schema.json                            │
│     返回:    accepted.schema.json  { id, status }    │
├────────────────────────────────────────────────────────────┤
│  2. GET /check/{id}                                        │
│     返回:    report.schema.json                             │
│                                                            │
│     状态:    pending → running → completed                  │
│                          └───→ error                       │
│                                                            │
│     轮询直到 status 为 "completed" 或 "error"               │
└────────────────────────────────────────────────────────────┘
```

## 特性

- **通用** — 支持任意 LLM 厂商（Claude、GPT、Gemini、Deepseek 等）
- **可扩展** — 可插拔的检测项系统，使用点分命名；消费方可安全跳过未知检测项
- **完整** — 覆盖请求、提交响应、判定、检测项、费用、性能指标、Token 审计
- **全生命周期** — 单一 report schema 覆盖 pending/running/completed/error 状态
- **版本化** — 遵循 semver，保证向后兼容
- **多语言** — 提供 TypeScript、Go、Rust 类型定义

## Schema 文件

| 文件 | 用途 |
|------|------|
| [`request.schema.json`](./schema/v1/request.schema.json) | 检测任务提交 |
| [`accepted.schema.json`](./schema/v1/accepted.schema.json) | 提交响应（任务 ID） |
| [`report.schema.json`](./schema/v1/report.schema.json) | 检测报告（全生命周期） |
| [`check.schema.json`](./schema/v1/check.schema.json) | 单个检测项 |
| [`token_audit.schema.json`](./schema/v1/token_audit.schema.json) | Token 审计 |

## 语言绑定

| 语言 | 路径 |
|------|------|
| TypeScript/JS | [`js/index.d.ts`](./js/index.d.ts) |
| Go | [`go/report.go`](./go/report.go) [`go/request.go`](./go/request.go) |
| Rust | [`rust/report.rs`](./rust/report.rs) [`rust/request.rs`](./rust/request.rs) |

## 判定类型

| 值 | 含义 |
|----|------|
| `authentic` | 官方正品 |
| `authentic_degraded` | 正品但有瑕疵 |
| `third_party` | 真模型，非官方渠道 |
| `suspicious` | 疑似篡改 |
| `counterfeit` | 假冒 |
| `inconclusive` | 无法判定 |

## 检测分类

| 分类 | 说明 |
|------|------|
| `fingerprint` | 模型身份指纹 |
| `protocol` | API 协议合规性 |
| `signature` | 密码学签名验证 |
| `capability` | 功能支持测试 |
| `behavior` | 行为验证 |
| `usage` | Token/费用分析 |

## 示例

### 请求
- [request-basic.json](./examples/request-basic.json) — 最简请求
- [request-full.json](./examples/request-full.json) — 完整请求（含选项和回调）

### 报告
- [claude-official.json](./examples/claude-official.json) — 官方 Claude，全部通过
- [claude-third-party.json](./examples/claude-third-party.json) — 通过 AWS Bedrock 中转
- [claude-counterfeit.json](./examples/claude-counterfeit.json) — 假冒检测
- [claude-running.json](./examples/claude-running.json) — 检测进行中
- [claude-error.json](./examples/claude-error.json) — 检测中途失败
- [gpt-example.json](./examples/gpt-example.json) — GPT-4o（展示通用性）

## 文档

- [完整规范](./docs/specification.md) — 完整的协议和 Schema 规范
- [对接指南](./docs/integration.md) — 如何消费和生产报告

## 采用者

- [CCTest](https://cctest.ai) — 业界最专业的 Claude API 检测平台

## 贡献

1. Fork 本仓库
2. 在 `examples/` 中提供示例输出
4. 提交 Pull Request

## 开源协议

[MIT](./LICENSE)
