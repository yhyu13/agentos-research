# ADR 0005 — Depend on Mastra for durable primitives; do not rebuild them

- **Status:** Proposed
- **Date:** 2026-12-13
- **Deciders:** OrgOS architecture
- **Evidence:** [Ch.4](../docs/04-open-source-and-standards.md), [platforms.yaml](../data/platforms.yaml)

## Context

OrgOS needs durable execution, suspend/resume with restart survival, tool
approval before execution, and replay. The assumption going in was that the
TypeScript ecosystem had orchestration but no governance layer, so these would
have to be built.

That assumption does not hold. Mastra (Apache 2.0) ships, in TypeScript:

- tool approval before execution — "require a human or external system to
  approve or reject any tool call before it executes"
  ([Mastra](https://mastra.ai/ai-agent-framework))
- `suspend()` / `resume()` / `bail()` with per-step `resumeSchema` and
  `suspendSchema` ([docs](https://mastra.ai/docs/workflows/human-in-the-loop))
- storage-backed recovery across restarts: `listSuspendedRuns()`,
  `approveToolCall()`, `declineToolCall()`, `recoverResume()`, with **run claims
  and leases** (abandoned after 60 seconds without renewal); the docs are
  explicit that an in-memory store loses snapshots on process exit
  ([docs](https://mastra.ai/docs/agents/human-in-the-loop))
- rewind and replay — persisted workflow state, time-travel to any step with its
  original context
- sandboxed workspaces with filesystem and code execution, plus reusable skill
  files
- supervisor agents, guardrails, scorers, evals, and per-trace token/latency/cost
  metrics

Rebuilding any of this is not a governance feature; it is a durability
subsystem, and durability is where small teams lose months. The lease-and-fencing
pattern in `recoverResume()` in particular is the kind of thing that only looks
simple until two processes race.

## Decision

1. **Depend on Mastra for**: suspend/resume durability, storage-backed recovery,
   tool approval transport, replay/time-travel, sandboxed workspace, tracing.
2. **Build only what Mastra does not model**:
   - adversarial multi-party review converging on explicit blockers
     (Mastra's supervisor coordinates; it does not object)
   - the organization as a loadable, portable, diffable artifact
   - a ledger that is a product surface with a stated invariant
     ("model-visible means logged"), rather than a trace store
3. Treat this as a **reversible, time-boxed bet**. Mastra is Apache 2.0, so the
   dependency can be forked or replaced if the coupling becomes a liability.
   Record the coupling points explicitly in the L2 preset loader and the L4
   breaker so they remain swappable.

## Consequences

**Positive**
- Removes the largest schedule risk (durable suspend/resume + cross-restart
  recovery) from the critical path.
- Gives L4's budget breaker a reference implementation for persisted,
  lease-fenced state instead of an in-memory counter.
- Narrows the differentiator claim to three things that can actually be defended.

**Negative**
- **Reduces the novelty claim.** "We have tool approval and replay" stops being
  a differentiator the moment a reader opens Mastra's docs. The ADR accepts this
  in exchange for focus.
- Introduces a dependency on Mastra's release cadence and API stability for
  concerns that are core to the product.
- Two orchestration models coexist (Cordis plugin runtime + Mastra workflows);
  without discipline this becomes two sources of truth about execution state,
  which is precisely the failure ADR 0003 removes for the manifest.

## Alternatives considered

- **Build durable execution in-house.** Rejected: the lease/fencing and
  snapshot-persistence work is a quarter of engineering for zero differentiation.
- **Adopt LangGraph.js instead.** Not rejected on merit — it is a reasonable
  alternative with comparable durability semantics — but Mastra's tool-approval
  and workspace primitives map more directly onto L1's action boundary. Revisit
  if Mastra's trajectory diverges.
- **Stay dependency-free and own everything.** Rejected: this is the decision
  that leaves L3 and the ledger unfinished for another year.

## Verification

- A test asserts a suspended run is recovered after simulated process restart
  using the persisted store, not memory.
- A test asserts `tools/pre-execute` denial happens *before* the underlying tool
  executes, and that the denial is recorded in the ledger with a rule id.
- A dependency-boundary review confirms no Mastra type appears in
  `src/types/workbench.ts` or `src/projection/projector.ts` — those must remain
  pure.
