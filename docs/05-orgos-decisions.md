# 5. Cutting OrgOS Surface Area: Adopt, Differentiate, and Retire Decisions Across L1–L4, the Ledger Plane, and the Observation Plane

### The verdict, plane by plane

Of the six planes, **two are structurally differentiated (ledger and projection), one is mis-implemented (L1), one is simulated (L3), one is under-specified (L4), and one is disconnected from its manifest (L2).** And after this week's reading of Mastra, the word "differentiated" carries a caveat it did not carry before: one of the two is differentiated against the *cloud platforms*, not against the TypeScript ecosystem OrgOS actually lives in.

| Plane | What is in the repo | Decision |
|---|---|---|
| Ledger | `SessionEvent` union, append-only (`src/types/events.ts:15`) | **Differentiate** — narrowly, see below |
| Projection | pure `deriveWorkbenchGraph` (`src/projection/projector.ts`); `cli.ts` renders `sampleEvents` | **Differentiate** — after it reads real sessions |
| L1 kernel | regex blocklist; only `agent/pre-step` registered (`src/plugin/index.ts:110-127`) | **Fix and shrink** |
| L2 preset | three TS constants vs. four YAML agents, unvalidated | **Reconnect** |
| L3 panel | in-process context emulation (`src/l3-panel/blind-panel.ts`) | **Re-aim** |
| L4 council | real veto semantics on a 50k in-memory counter (`src/l4-council/council-bus.ts`) | **Keep veto, rebuild breaker** |

### Retire: the table-stakes list

Microsoft Agent Framework reached 1.0 GA on April 2, 2026, with these patterns "now first-class and consistently built in from the get-go" ([MAF at BUILD 2026](https://devblogs.microsoft.com/agent-framework/microsoft-agent-framework-at-build-2026-announce/)). AWS delivers the infrastructure primitives managed ([AgentCore FAQs](https://aws.amazon.com/bedrock/agentcore/faqs/)). And Mastra — TypeScript, Apache 2.0, the same runtime OrgOS compiles to — ships the approval and durability layer ([Mastra](https://mastra.ai/ai-agent-framework)).

| Capability | Who ships it free | Verdict |
|---|---|---|
| Context compaction | MAF automatic mid-loop; OpenAI Agents API auto-compaction | **Strike** |
| File memory / work-item state | MAF `FileMemoryProvider`, `TodoProvider` | **Strike** |
| Plan/execute split | MAF `AgentModeProvider` | **Strike** |
| Skill discovery | MAF `AgentSkillsProvider` | **Strike** |
| Background subagents | MAF `BackgroundAgentsProvider`; OpenAI `max_concurrent_subagents` | **Strike** |
| Per-call tool approval | MAF `ToolApprovalAgent` ("don't ask again"); Mastra `requireApproval` / `requireToolApproval` | **Strike** |
| **Approval that survives a restart** | Mastra `listSuspendedRuns()`, `approveToolCall()`, `recoverResume()` ([agents HITL](https://mastra.ai/docs/agents/human-in-the-loop)) | **Strike** |
| **Suspend/resume mid-run** | Mastra `suspend()`/`resume()`/`bail()`, per-step `resumeSchema`/`suspendSchema` ([workflow HITL](https://mastra.ai/docs/workflows/human-in-the-loop)) | **Strike** |
| **Rewind / replay to a step** | Mastra persisted workflow state, time-travel with original context | **Strike** — replay, not record; see ledger |
| Tracing + per-trace cost | MAF `OpenTelemetryAgent`; Mastra token/latency/cost per trace | **Strike** |
| Sandbox isolation | AgentCore Runtime microVMs; Foundry per-session VM; Mastra Workspaces | **Strike** |
| Managed memory / gateway / identity | AgentCore Memory, Gateway, Identity | **Strike** |
| Tool allow-listing as policy | AgentCore Policy (Cedar); Entra Agent ID ([what's new](https://learn.microsoft.com/en-us/entra/agent-id/whats-new-agent-id)) | **Adopt as data** |

The Mastra rows are the ones that hurt, because OrgOS cannot plead ecosystem mismatch. The docs are blunt about the failure mode OrgOS is currently in: "Suspended runs only survive restarts when your Mastra instance is configured with a persistent storage provider. The default in-memory store loses snapshots when the process exits."

One row survives, and it is not free. L2's `allowedTools` / `deniedTools` sits in Cedar and Entra territory, not SDK-default territory — which is exactly why it must stop being TypeScript literals. MCP `2026-07-28` made `Mcp-Method` and `Mcp-Name` mandatory headers so "gateways, rate limiters, and WAFs can route, meter, and authorize on headers without parsing JSON bodies" ([MCP release](https://blog.modelcontextprotocol.io/posts/2026-07-28/)). The industry is moving allow-listing to the gateway. Three arrays in `src/l2-preset/expert.ts` put it where no security owner will look.

### Fix L1 — and make it smaller

**Wire `tools/pre-execute`.** Declared in the `SessionEvent` union at `src/types/events.ts:15`, registered nowhere. `src/plugin/index.ts:110-127` registers exactly one waterfall, `agent/pre-step`. So the action boundary is a type, not a hook, and any OrgOS claim about enforcement at the action layer is today false. The fix is a day: a second waterfall that calls the policy check and rejects with the same `{kind:'reject', injectedPrompt}` shape the pre-step hook already uses. Mastra's `requireApproval` shows the shape it should take — pause before `execute`, not after. An enforcement point that is not on the only path to the action is not an enforcement point.

**Demote the regex audit.** `src/l1-kernel/self-audit.ts` detects sycophancy with a blocklist of ~11 literal phrases (`你说的对`, `完全正确`, `great point`, `flawless idea`) and generates "hidden assumptions" from two or three regexes (`/url.*query/`, `/直接.*内存/`) plus a fallback string. That is a lint rule. It passes any paraphrase — "that's fair, I'd only add…" — and fires on legitimate agreement like "you're right that the migration is reversible." The counter-example table is hardcoded per domain and cannot generalize. Keep it as a near-free pre-filter; delete the word *semantic* from its name.

The evidence for shrinking is measured. A reviewer checking every tool call "raised cost per ticket by ~89% and didn't improve accuracy," and the evaluator that ran after each intermediate build stage under Opus 4.5 became "a single work completion check of the final application" under 4.6 ([Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/)). The per-step reviewer is what got removed. The defensible 2026 shape: **coarse gate at high-consequence actions, completion-criteria check at the end, evidence gate on claims** — which is nearly what `auditEvidenceGate(stepCtx.plannedStep, stepCtx.recentTools)` already does once you stop calling it self-audit.

### Rescue L3 by changing what it reviews

`src/l3-panel/blind-panel.ts` builds `contextPoolA/B/C = {subagentId, history:[proposal]}` in one process. Its header says it "Emulates DSH `ctx.subagents.startContinuable()` with isolated contexts." *Emulates* is the honest word. `isContextLeaked` is a field, not a control, so the panel cannot detect a leak it did not create.

The other problem cuts the opposite way: requiring fact-finding to route through a specialist "raised cost per ticket by ~55%" because the specialist ran its own lookups and the main agent looked up the same order anyway. Mandatory delegation is a cost, not a control.

Do not delete L3; re-aim it. Adversarial review survives only where being wrong is expensive — an architecture choice, an irreversible action, an external claim — never for fact-finding, never per tool call. Define the panel by the objection it must raise: Anthropic's guidance is to "avoid fixed sub-agent roles (e.g., roles that mirror your org chart)," which invalidates `resources.agents: [red-team-reviewer, minimalist-advocate, security-auditor, sdd-synthesizer]` as a roster and replaces it with three testable objections — *security boundary crossed, action irreversible, assumption hidden*. Mastra does not cover this ground: its supervisor is a coordinator and its scorers are graders, neither an adversarial panel with blocker convergence. So L3-as-adversarial-review stands outside Mastra, while L3-as-"we have isolated reviewers" does not.

### The ledger is the product — but not because it is rare

An earlier draft of this section claimed that an addressable, replayable record of model-visible state was rare across six platforms and that Anthropic was the exception. **That claim does not survive the AWS policy documentation, and the correction matters more than the original point did.** A reader who catches an overclaim here would discount the rest of the report, so state it plainly: the ledger is not novel. It exists in at least two vendors, serving two different consumers.

**Anthropic exposes the record to the model.** Managed Agents virtualized the session as "the append-only log of everything that happened," interrogated through `getEvents()` for positional slices, rewound for context, resumable via `wake(sessionId)` and `getSession(id)` ([Scaling Managed Agents](https://www.anthropic.com/research/managed-agents)). It documents no pre-action policy engine.

**AWS retains the record for the policy engine.** AgentCore temporal policies are "policies whose decisions depend on the history of an agent's actions within a session, not on the current request alone," and can enforce "requiring an approval before an action, limiting how many times an action runs within a time window, or keeping a running total under a threshold" ([Temporal policies](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/policy-temporal.html)). The mechanism is stated outright: "The policy engine records each session's events and evaluates these conditions on every request, so you express session-aware rules as policy instead of tracking events in your agent or tool code." Plain Cedar could not do this — "Standard Cedar policies are stateless and consider only the current request" — so AWS built the record as a precondition. A rule cannot ask "was approval granted before this transfer" unless something durable remembers. **AWS has a ledger. It is infrastructure, not a marketing surface.** It does not expose that record to the model as a queryable context object.

Neither vendor publishes a system in which **one** durable record of model-visible state is simultaneously queryable by the agent and evaluable by pre-action policy, on the same semantics. That is the unoccupied position, and it is a narrower claim than the design documents make.

Why nobody has occupied it is now explicable rather than mysterious: the two consumers demand incompatible scopes. AWS's history is deliberately a session-scoped enforcement window — caller-supplied session ID, a 24-hour maximum time window, 20 temporal policies per engine, and an explicit warning that a new session begins a new count, so a count-based rate limit constrains activity within a session rather than across all of a caller's sessions ([Temporal policies](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/policy-temporal.html)). That is an enforcement record, pruned by design. Anthropic's session is the opposite: durable, resumable, model-readable. Reconciling a bounded enforcement window with a permanent audit trail is the actual engineering work — not drawing the diagram.

That reconciliation is what three vendors converged toward, from different directions — and what a fourth declined on purpose. Anthropic puts the session outside the sandbox and outside the context window. AWS evaluates at the gateway "at the boundary outside of agent's code," over recorded history ([Policy in AgentCore](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/policy.html)). xAI runs the agent harness apart from the per-user microVM that holds the computer, keeps a separate store on the harness host for conversations, memories, routines and uploaded files, and enforces isolation, network rules, connector policies and inference hooks directly rather than leaving them to model judgment ([Grok Bot security](https://docs.x.ai/grok-bot/security)). Mastra, which ships replay, rules itself out as the record: "Snapshots for agent runs are minimal resume artifacts: they hold only what's needed to resume the suspended run and are deleted once the run finishes. Use tracing for the execution record and memory for the conversation history" ([agents HITL](https://mastra.ai/docs/agents/human-in-the-loop)). **Three implementations of one principle — the log is not the window — and one deliberate refusal to be the log.** Replay is not record, and Mastra says so in its own docs. That is a stronger argument for OrgOS's Ledger Plane than uniqueness ever was: it locates the gap by design intent rather than by market survey.

Which moves the burden. OrgOS does not need to prove the idea; it needs to prove the combination. `deriveWorkbenchGraph(sessionId, activeFeature, events, artifacts)` in `src/projection/projector.ts` is pure — nothing stored, everything derived, one stream feeding both the view and the audit. That is the right primitive. But `src/projection/cli.ts` hands it a hardcoded `sampleEvents` array with fabricated timestamps and the literal session id `'dsh-session-20261212'`. A workbench that renders fixtures is a demo, not a control, and until `cli.ts` reads a real session, OrgOS has not demonstrated the one thing it claims and no one ships.

**Decision: stop treating projection as visualization and treat it as the audit surface.** The same pure function should answer "why did the agent believe X at step N" — the question a compliance reviewer asks, that no log viewer answers, and that a session-scoped policy window is designed not to retain.

### L2: the manifest and the runtime disagree

`orgos.yaml` declares four agents and one council. `src/l2-preset/expert.ts` hardcodes three presets. Nothing compares them. Two declared agents have no preset; one preset is undeclared. Editing the YAML changes nothing at runtime; editing the TypeScript is invisible to the manifest. Half a day fixes it: manifest becomes the source of truth, presets load from it, and one test asserts every `resources.agents` path resolves to a loadable preset with non-empty `allowedTools` and declared `deniedTools`.

### Under-specify L4 on purpose

Keep the veto. A per-decision veto with blocker-convergence semantics is genuinely rare: human-in-the-loop approval blocks on a person, and Mastra's supervisor coordinates rather than adjudicates.

Rebuild the breaker. `tokenBudgetLimit = 50000` in `src/l4-council/council-bus.ts` is incremented in memory by `recordTokenUsage(tokens)` — no persistence, no per-agent or per-department attribution, gone on restart. It is a counter wearing the name of a control.

The shape of the fix is proven rather than speculative, and the proof is unusually direct: AWS expresses *exactly* a token-budget breaker as a policy rule over session history — "keeping a running total under a threshold" — and had to extend its policy language to do it. Temporal policies are written in Dogwood, which adds `formerly within` and `since within` for event matching plus `count` and `sum` aggregations over matched events inside a window, because "Standard Cedar policies are stateless and consider only the current request" ([Temporal policies](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/policy-temporal.html)). Those four operators are the entire vocabulary a budget breaker needs. That a major vendor had to build a language extension to get them is evidence the requirement is real, not that OrgOS should reach for Dogwood: Dogwood is an AWS language, evaluated by AWS's policy engine at an AWS gateway, and OrgOS cannot adopt it. What transfers is the shape. OrgOS would express the equivalent rule in whatever evaluation path already runs inside the plugin — pre-action, over the persisted ledger, in the same place `tools/pre-execute` belongs.

Durability comes from the same place Mastra gets it: `recoverResume()` takes over a claim "once it's abandoned: claimed but not started for 60 seconds, or, on storage with run fencing, started and its lease not renewed for 60 seconds," rejecting with `AGENT_RESUME_ALREADY_CLAIMED` or `AGENT_RESUME_NOTHING_TO_RECOVER` ([agents HITL](https://mastra.ai/docs/agents/human-in-the-loop)).

And OrgOS is not adapting AWS's pattern here so much as **correcting** it. AWS shipped the language and then handed the scope to the governed party: the session ID is caller-supplied, the Gateway will not mint one on the caller's behalf, and a new session begins a new count. A budget control whose window the spender can reset is not a budget control. OrgOS's advantage is not that it thought of declarative budgets — AWS did — it is that a subtree scope over a persisted stream is not resettable by the caller. That is the one property a budget owner actually needs, and it is the property AWS's design leaves open. Anthropic sets the enforcement bar to match: `maxBudgetUsd` compares against a `total_cost_usd` that includes subagent requests, then refuses new spawns with `Budget limit reached`, stops running background subagents, and ends with `error_max_budget_usd` ([agent loop](https://code.claude.com/docs/en/agent-sdk/agent-loop)).

Verdict: **veto stays; the breaker is rebuilt as a declarative rule over persisted state with per-subtree attribution — or it is deleted.** An unenforceable budget control is worse than none, because it manufactures assurance that does not survive a restart.

### What this changes for AgentOS

**Adopt** — MAF's harness defaults, AgentCore's managed primitives, and Mastra's durable HITL for the consent path. Do not reimplement compaction, memory, work-item state, skills, approval, suspend/resume, sandboxing, or tracing. But do not mistake the free tier for the governance layer: `requireApproval` "only applies to calls an agent makes," and RBAC, SSO and audit logs are enterprise tier — the Apache 2.0 release ships the consent gate without the authorization boundary. Adopt gateway-header authorization from MCP `2026-07-28` as the eventual home for L2 policy.

**Differentiate** — narrowly: the append-only `SessionEvent` ledger as a replayable record of *control-plane decisions*, pure projection over it as the audit surface, and the L4 veto with non-resettable subtree scope. Nothing else in this repo is defensible.

**Drop** — the claim that L1 performs semantic self-audit; the per-step reviewer; the per-tool-call panel; isolation that is a same-process comment; hardcoded presets; the in-memory budget limit.

### Sequenced plan

1. **Wire `tools/pre-execute`** (~1 day). Turns a type into a hook. Highest ratio in the repo.
2. **Manifest as truth + invariant test** (~0.5 day). Ends the two-sources split before it grows another preset.
3. **Real events into the workbench** (~2 days). Replace `sampleEvents` in `src/projection/cli.ts`.
4. **L1 demotion + completion-check reshape** (~3 days). Rename, retarget to end-of-run criteria, keep the blocklist as pre-filter.
5. **L4 budget persistence** (~1 week). Rule over the persisted ledger, evaluated pre-action; claim/lease discipline per Mastra; attribution written to the event stream.

**Do not build this quarter:** orchestration, a memory subsystem, a sandbox, an approval queue, a replay mechanism, or an MCP client. All six are commoditized in TypeScript. The dual-plane framing remains the right north star — probabilistic execution plane, deterministic control plane, ledger as the seam ([Model-Native Computing Architecture](https://arxiv.org/abs/2606.00288)) — but that paper is a conceptual survey with no experimental validation, so it licenses the architecture, not the scope.

---

## Key findings

- **The action boundary is typed but unwired.** `tools/pre-execute` exists in the `SessionEvent` union and is registered nowhere; only `agent/pre-step` is live (`src/plugin/index.ts:110-127`). Deterministic enforcement at the tool call — Chapter 2's conclusion — is not in effect.
- **L1's "self-audit" is a keyword filter.** ~11 literal phrases plus 2-3 regexes and a hardcoded counter-example table (`src/l1-kernel/self-audit.ts`); it cannot generalize and will misfire on legitimate agreement.
- **L3's isolation is a comment, not a control.** Three context objects in one process (`src/l3-panel/blind-panel.ts`); `isContextLeaked` is a field.
- **L4's breaker does not survive restart.** `tokenBudgetLimit = 50000` is an in-memory counter with no per-agent attribution (`src/l4-council/council-bus.ts`).
- **The ledger is real but not novel.** Two vendors keep one for different consumers; the unoccupied position is a *single* record serving both. Four vendors converge on "the log is not the window."
- **L2 has two sources of truth.** Four agents in `orgos.yaml`, three presets in code, nothing validating agreement.
- **The workbench renders fixtures.** `deriveWorkbenchGraph` is pure and correct; `src/projection/cli.ts` feeds it `sampleEvents` with a literal `'dsh-session-20261212'`.
