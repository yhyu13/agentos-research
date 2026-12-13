# ADR 0001 — Enforce at the action boundary, not in the prompt

- **Status:** Accepted
- **Date:** 2026-12-13
- **Deciders:** OrgOS architecture
- **Evidence:** [Ch.2](../docs/02-dual-plane.md), [Ch.5](../docs/05-orgos-decisions.md), [sources.yaml](../data/sources.yaml)

## Context

OrgOS claims two L1 hook points: `agent/pre-step` and `tools/pre-execute`. Only
`agent/pre-step` is registered (`src/plugin/index.ts:110-127`). `tools/pre-execute`
exists solely as a member of the `SessionEvent` type union
(`src/types/events.ts:15`).

Meanwhile the market evidence points the other way from where the code is.
Deloitte's 2026 survey of 3,235 leaders across 24 countries found ~80% lack
decision boundaries, real-time monitoring, or audit trails
([Deloitte, 2026](https://www.deloitte.com/us/en/insights/topics/emerging-technologies/ai-agents-scaling-faster.html)).
AWS ships a Cedar policy layer that governs what an agent may do
([AWS](https://aws.amazon.com/bedrock/agentcore/faqs/)). Microsoft ships
`ToolApprovalAgent`
([Microsoft](https://devblogs.microsoft.com/agent-framework/microsoft-agent-framework-at-build-2026-announce/)).
Every serious platform puts its enforcement at or before the tool call.

There is also a cost argument that constrains *how* we enforce. Anthropic
measured, on a 44-ticket support-desk benchmark with planted anti-patterns,
that a reviewer checking **every tool call** raised cost per ticket by ~89%
with no accuracy gain, and that a verification ritual raised cost ~23% for no
performance gain
([Anthropic, 2026](https://claude.dev/blog/unhobbling-agent-harnesses/)).

Together these two facts give a narrow, non-obvious prescription: enforcement
must be **deterministic and pre-action**, but must **not** be per-call semantic
review.

## Decision

1. Register `tools/pre-execute` as a real waterfall hook. It performs
   **deterministic** checks only — allow-list membership, path and network
   boundary, irreversible-operation flag, budget headroom. No model call
   inside the hook.
2. Keep `agent/pre-step` for evidence-gate checks on *claims*, not for
   reviewing every step's content.
3. Move all **semantic** judgement to a single completion-time check, plus
   targeted adversarial review of high-consequence decisions (see ADR 0004).
4. Any hook that would require a model call per tool invocation is rejected by
   default. If a case genuinely needs it, it must be gated to a named
   high-consequence action class and must ship with a measured cost delta.

## Consequences

**Positive**
- The design matches what every enterprise platform does, so the claim
  "governance plane" becomes true rather than aspirational.
- Deterministic hooks are cheap, unit-testable, and replayable from the ledger.
- Avoids the measured +89% per-call review trap by construction.

**Negative**
- Deterministic checks cannot judge intent. A well-formed but malicious action
  that satisfies the policy passes.
- Requires a real action-class taxonomy before the hook is useful; an empty
  policy is indistinguishable from no policy.
- `tools/pre-execute` must sit on the hot path, so its p99 latency becomes a
  product constraint.

## Alternatives considered

- **Per-call LLM reviewer.** Rejected: measured +89% cost, zero accuracy gain.
- **Prompt-level rules only** (put the constraint in the system prompt).
  Rejected: this is precisely the "hobbling" pattern Anthropic removed >80% of
  from Claude Code's system prompt with no eval regression, and it is not
  enforceable or auditable.
- **Post-hoc log audit only.** Rejected as sole control: detects harm after the
  fact, which fails the Deloitte decision-boundary requirement.

## Verification

- A test asserts `ctx.waterfall` is called with `'tools/pre-execute'` during
  `apply()`.
- A test asserts a denied tool never executes when the hook rejects.
- Ledger contains a `tools/pre-execute` event for every rejected action with the
  rule id that fired.
