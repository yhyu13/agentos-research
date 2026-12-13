# The Deterministic Control Boundary

**A research repository on enterprise agent architecture, 2026.**

Six platforms sell what they call an agent harness. This repository takes them apart, compares them on one frame, and converts the findings into adopt / differentiate / drop decisions for **OrgOS** — a TypeScript agent operating system built as a Cordis plugin on DeepSeek Harness.

The finding is narrow and it is not the one the market narrative implies. The limiting factor for enterprise agents in 2026 is not model capability. It is the absence of a **deterministic control boundary** — a point where the decision about an agent's action is made by code the agent cannot argue with and cannot reach. Almost everything else an agent OS might claim as differentiated work now ships as a free SDK default.

---

## The claim in one page

**The economics do not support the sizing.** Gartner's own agent line sits at $30B for 2026 against $458B of AI software. The widely circulated $201.9B figure is 6.7× that and traces to no Gartner primary. Gartner also redefined its own category between its September and November 2026 forecasts, so any series spanning both compares two different objects. The planning number is McKinsey's: ≤10% of organizations have scaled an agent in any single business function.

**Cancellation is a governance statistic, not a capability verdict.** Gartner's >40%-canceled forecast names cost, unclear value and inadequate risk controls — none of them model capability. Deloitte's finding that ~80% of enterprises lack defined decision boundaries, real-time monitoring and audit trails is not adjacent to that forecast. It is the mechanism behind it.

**The harness commoditized, and the vendors know it.** Context compaction, file memory, todo state, plan/execute modes, skill loading, approval rules, OpenTelemetry tracing and per-session sandboxing all ship as defaults in Microsoft Agent Framework 1.0. Claiming them as differentiated work is claiming credit for reinventing a shipped default. Three of six vendors converge on the same structural move — the loop leaves the container — which means the loop is not the moat either.

**What is actually rare splits three ways, and nobody ships the union.** Anthropic keeps a ledger that is *model-facing*: `getEvents()` returns positional slices of the append-only session, so the log is how the model obtains context at all. AWS keeps one that is *policy-facing*: temporal policy conditions are the only consumer, and there is no interface to it. xAI keeps one that is *stored but unexposed*. No vendor ships a single record readable by both consumers on the same semantics — and the structural reason is that the two consumers demand incompatible scopes. Reconciling a bounded enforcement window with a permanent audit trail is the actual engineering work.

**AWS proves the idea and then hands away the scope.** Temporal policies are the only shipped policy language with stateful authorization constructs that reason over history — Dogwood extends Cedar rather than competing with it, adding `formerly within`, `since within`, `count` and `sum` because stateless Cedar could not express them. Enforcement is deterministic. But the session ID is caller-supplied, the Gateway will not mint one, and "starting a new session begins a new count." A budget control whose window the spender can reset is not a budget control.

**The cost data condemns instructions, not constraints.** Anthropic measured a reviewer checking every tool call at +89% cost with no accuracy gain, mandatory specialist delegation at +55%, a verification ritual at +23%, a "be extra careful" booster at +11%. Deterministic pre-execution authorization never appears in that benchmark. Enterprises reading those numbers as "less governance" are drawing the opposite of the supported inference.

---

## What this means for OrgOS

Read [Chapter 5](docs/05-orgos-decisions.md) for the full argument. The short version:

| Plane | State in the repo | Decision |
|---|---|---|
| Ledger | `SessionEvent` union, append-only | **Differentiate** — narrowly |
| Projection | pure `deriveWorkbenchGraph` | **Differentiate** — once `cli.ts` reads real sessions |
| L1 kernel | regex blocklist; only `agent/pre-step` wired | **Fix and shrink** |
| L2 preset | three TS constants vs. four YAML agents | **Reconnect** |
| L3 panel | in-process context emulation | **Re-aim** |
| L4 council | real veto on a 50k in-memory counter | **Keep veto, rebuild breaker** |

**Three things are worth building.** Adversarial review converging on explicit blockers — no TypeScript project models "N independent reviewers must each return NO_OBJECTION or raise a blocker that is explicitly resolved or dismissed." The organization as a loadable, diffable artifact — Mastra packages agents as code inside a Node app, not as a manifest another harness can ingest. A ledger held as an invariant rather than delegated to a trace backend — Mastra's snapshots are, in its own words, "deleted once the run finishes."

**Everything else is a cost centre with a public reference implementation.** Apache 2.0 makes "we have tool approval and replay" a non-differentiator twice over: free to adopt, and free for a competitor to match. Mastra is simultaneously a dependency and a competitor.

**One defect is load-bearing and cheap.** `tools/pre-execute` is declared in the `SessionEvent` union at `src/types/events.ts:15` and registered nowhere; `src/plugin/index.ts:110-127` wires exactly one waterfall, `agent/pre-step`. The action boundary is a type, not a hook. Every claim OrgOS makes about enforcing at the action layer is, until that is fixed, false — and the fix is roughly a day.

---

## The six chapters

| | Chapter | What it establishes |
|---|---|---|
| — | [Method](docs/00-method.md) | Evidence tiers, confidence labels, and four refusals |
| 1 | [Adoption economics](docs/01-adoption-economics.md) | The intent-to-production gap; why market sizing does not reconcile; why outcome pricing forces a spend breaker |
| 2 | [Dual-plane architecture](docs/02-dual-plane.md) | The deterministic control boundary; three consolidating primitives; the measured cost of harness anti-patterns |
| 3 | [Harness teardowns](docs/03-harness-teardowns.md) | Six vendors on one five-part frame; the commoditization boundary; where the field splits |
| 4 | [Open source and standards](docs/04-open-source.md) | Stateless MCP under AAIF; framework divergence; the TypeScript gap, restated honestly |
| 5 | [OrgOS decisions](docs/05-orgos-decisions.md) | Adopt / differentiate / drop across L1–L4 and both planes, with a sequenced plan |

Decisions recorded as ADRs: [enforce at the action boundary](adr/0001-enforce-at-action-boundary.md) · [the ledger is the product](adr/0002-ledger-is-the-product.md) · [the manifest is truth](adr/0003-manifest-is-truth.md) · [review by objection](adr/0004-review-by-objection.md) · [depend on Mastra](adr/0005-depend-on-mastra.md).

---

## How to read the evidence

Every claim carries a citation to a URL that was fetched during research. `data/sources.yaml` is the ledger: **67 entries**, each with a `tier`, a `verified` status and — where the source has a limit — a `caveat`. Two mechanical gates enforce this:

```bash
node scripts/check-sources.mjs   # every cited URL exists in the ledger
node scripts/lint-docs.mjs       # every chapter has a decision block; no marketing vocabulary
```

Both pass. `check-sources.mjs` is the strict one: a citation without a ledger entry fails the build.

**This repository contains corrections to its own earlier drafts, stated in place.** Chapter 3 retracts "xAI publishes no harness internals" after finding a security page that documents the architecture more explicitly than Microsoft's. Chapter 4 retracts "TypeScript has almost nothing in the governance layer" — a reader could disprove it in one URL. Chapter 5 retracts "the ledger is rare" after the AWS policy documentation showed it is not. Each retraction is left visible rather than silently edited, because the corrected claim is more useful than the original and the pattern is itself a finding: **in this category, vendor security and policy documentation is materially better than the coverage of it.**

---

## Scope and limits

- **No cross-framework benchmarks.** The circulating tables have no published task set, model pin, repetition count or variance. Even vendor-published figures measure that vendor's own optimisation. The gap is left as a gap.
- **No market-size triangulation.** The spread across agentic-AI sizing claims is 6.7× and definitional. Averaging incomparable definitions produces a number with no referent.
- **Anthropic's cost figures are illustrative, not generalizable.** A toy 44-ticket support-desk benchmark with anti-patterns the authors planted. Directionally informative; cited with the caveat attached every time.
- **The "95% of pilots fail" claim could not be verified.** A PDF purporting to be the MIT NANDA report circulates at a third-party host and could not be opened. It is cited only to say so.
- **Vendor security documentation is treated as evidence of design intent, not of implementation quality.** Where a vendor documents a limit, that is quoted. Where a vendor is silent, the absence is noted as an absence of documentation, not proof of absence of capability.
- **The retrieval layer used for this research substitutes entity names.** Two sources were therefore paraphrased rather than quoted, under the rule in the method chapter. Every `docs.x.ai` claim in this repository is paraphrase.

Chapters 2 (2,299 words), 3 (~1,720) and 5 (~1,860) exceed the 1,500-word band set in the method chapter. The overruns are recorded rather than resolved by deleting verified analysis — the alternative was cutting the counter-evidence (Chapter 2's principal-versus-deputy disagreement, Chapter 3's xAI teardown) that makes the argument non-obvious.

---

## Repository layout

```
docs/            the report, one file per chapter
adr/             decision records for OrgOS
data/sources.yaml   source ledger — the authority for every citation
data/platforms.yaml six-platform comparison on the A–E frame
scripts/         citation gate, editorial gate, submodule attach
```

## Using this as a submodule

The repository is designed to be vendored into an agent-OS home repo:

```bash
git submodule add https://github.com/yhyu13/agentos-research.git research
```

`scripts/attach-submodule.sh` does this idempotently and refuses to run twice.

## Licence

Apache 2.0. See [LICENSE](LICENSE).
