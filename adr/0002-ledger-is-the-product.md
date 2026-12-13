# ADR 0002 — The ledger is the product; the workbench must read real events

- **Status:** Accepted
- **Date:** 2026-12-13
- **Deciders:** OrgOS architecture
- **Evidence:** [Ch.3](../docs/03-vendor-teardowns.md), [Ch.5](../docs/05-orgos-decisions.md)

## Context

`deriveWorkbenchGraph(sessionId, activeFeature, events, artifacts)` in
`src/projection/projector.ts` is a pure function over `SessionEvent[]`. That is
architecturally the strongest thing in the repo: state is derived, never stored,
so the view cannot drift from the record.

However `src/projection/cli.ts` constructs a hardcoded `sampleEvents` array
(fabricated `EVT-01`… ids, a literal `'dsh-session-20261212'`, synthetic
timestamps) and projects *that*. The workbench therefore renders fixtures. A
projection of fixtures demonstrates the idea and proves nothing about a session.

Cross-platform evidence says this is the differentiator worth protecting.
Reviewing six first-party platforms on a five-part frame (execution substrate,
context policy, control surface, durability/ledger, extension model), an
**addressable, replayable record of model-visible state exposed as a product
surface** is rare: Anthropic has `getEvents()` as a durable session log outside
the context window
([Anthropic, 2026](https://www.anthropic.com/research/managed-agents)); AWS and
Microsoft document telemetry and traces, which is observability, not a context
object; xAI documents neither. See [platforms.yaml](../data/platforms.yaml).

**But the claim needs a qualification, and it is the most important correction in
this repo.** Two separate findings narrow it.

*Finding 1 — AWS has a ledger too.* AgentCore Policy supports session-temporal
conditions: rules that decide on "what has already happened earlier in the same
session — for example, requiring that an approval was granted before a transfer,
blocking an action after it has run a set number of times, or keeping a running
total under a budget"
([AWS](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/policy.html)).
A rule cannot ask those questions without a durable, queryable record of the
session. So the ledger is not unique to Anthropic; it exists in two vendors for
two different consumers — Anthropic exposes the log to the **model** (`getEvents()`,
positional slices, rewind), AWS retains it for the **policy engine**. Neither
publishes a system where one ledger serves both.

*Finding 2 — Mastra replays too.* Mastra (Apache-2.0 TypeScript) ships "Rewind
and Replay … time-travel back to any step with its original context"
([Mastra](https://mastra.ai/ai-agent-framework)). So "nobody can replay" is
false, and false about a framework in this repo's own language.

The defensible claim is therefore narrower than the design documents imply:
**one durable record of model-visible state, simultaneously queryable by the
agent for context assembly and evaluable by pre-action policy on the same
semantics, is the unoccupied position.** Not "we have a ledger." Not "we can
replay." The combination.

That narrowing is a net gain, because it converts a uniqueness bet into a
convergence claim: Anthropic (session), AWS (substrate of temporal policy), xAI
(harness-side store — "the agent harness runs outside that computer", with
"limits that don't depend on the LLM"), and Mastra (persisted workflow state)
independently arrived at "the log is not the window." Four implementations means
the pattern is settled, not speculative — which is a better foundation to build
on than being alone would have been.

The academic framing supports the same split: ICA describes a probabilistic
execution plane separated from a deterministic control plane
([arXiv 2606.00288](https://arxiv.org/abs/2606.00288)) — a ledger is what lets
the control plane reason about what the execution plane actually did.

## Decision

1. The **ledger** (`SessionEvent` stream + `deriveWorkbenchGraph`) is the
   product surface. Projection is the audit interface, not a dashboard.
2. The **differentiator is the combination, not the log**: one record that
   context assembly reads *and* that pre-action policy evaluates. Building only
   the model-facing half reproduces Anthropic; building only the policy-facing
   half reproduces AWS. Neither half alone is defensible.
3. Budget state is **derived from the ledger**, not counted in application code
   — the same move AWS expresses declaratively as a temporal rule ("keeping a
   running total under a budget"). This removes the in-memory counter in
   `council-bus.ts` as a category error rather than as a bug.
4. `cli.ts` must read a **real** session event source. `sampleEvents` moves to
   a `fixtures/` path used only by tests.
5. The ledger becomes append-only and self-describing: every event carries the
   `sessionId`, a monotonic index, the tier (L1–L4), and for hook events, the
   rule id and the decision.
6. "Model-visible means logged" is enforced by a test, not a comment: any input
   assembled for a model call must appear as an event before the call event.

## Consequences

**Positive**
- Turns a demo into an audit artifact — the one thing the market review says is
  scarce.
- Makes replay, regression testing, and post-incident forensics possible from
  one data structure.
- Enables deterministic hooks (ADR 0001) to be evaluated offline against
  recorded sessions.

**Negative**
- Storage and schema evolution become real concerns; the event schema becomes a
  public contract and needs versioning.
- Redaction becomes mandatory before any ledger is shared or exported — session
  logs contain user content by definition.
- Fixtures must still be maintained for tests, so `sampleEvents` does not
  disappear; it changes status from "runtime input" to "test data".

## Verification

- `pnpm project` against a recorded session produces a graph whose node count
  equals the event-derived expectation, with no hardcoded ids in output.
- A test greps production sources for `'dsh-session-'` literals and fails.
- A round-trip test replays a recorded ledger and derives an identical graph.
