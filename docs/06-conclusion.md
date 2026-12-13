# 6. Conclusion: What the Field Settled, What It Left Open, and What That Licenses

Five chapters of evidence support one architectural claim and one strategic claim, and it is worth separating them because they carry different weight.

The architectural claim is that **the deterministic control boundary is the load-bearing structure of an enterprise agent system**, and that the field converged on it before anyone named it. AWS enforces Cedar at a gateway "at the boundary outside of agent's code." Microsoft evaluates Conditional Access outside the model loop. Anthropic removes credentials from the sandbox so "the harness is never made aware of any credentials." xAI states its limits "don't depend on the LLM" and gives the reason: because an AI model can be misled. Four independent implementations, one boundary, no shared vocabulary. That is as close to convergent evidence as this field offers, and it is descriptive rather than causal — no study shows a dual-plane design outperforms a monolithic one, and the paper that named the split says so about itself.

The strategic claim is narrower and more useful: **the harness commoditized, and what remains unoccupied is the reconciliation of two consumers over one record.** That claim survived three attempts to break it and came out smaller each time, which is the only reason to trust it.

## The three corrections that shaped the argument

This report corrected itself three times, and the pattern is worth naming because it is a finding rather than an accident.

**Chapter 3 claimed xAI publishes no harness internals.** Wrong — `docs.x.ai/grok-bot/security` documents four trust boundaries, a per-member microVM with the harness deliberately outside it, credential indirection as a property of the model, and inference hooks that block a request before the model sees it. It is more explicit about the control plane than Microsoft's Foundry documentation.

**Chapter 4 claimed TypeScript has almost nothing in the governance layer.** Wrong in one URL — Mastra ships pre-execution approval, durable suspend/resume with 60-second lease takeover, and replay. Microsoft ships `agent-governance-typescript` with a Rego/Cedar policy engine and hash-chained audit verification.

**Chapter 5 claimed an addressable, replayable ledger of model-visible state is rare.** Wrong — AWS keeps one, and it is a precondition for temporal policy rather than a feature.

Each correction came from reading a primary source more closely than the secondary coverage had. None came from a vendor blog post or an analyst summary. The pattern is specific: **in this category, security and policy documentation is materially better than the reporting on it**, and a teardown assembled from launch announcements will be wrong about the control plane in particular. Any claim this repository makes about governance is sourced to a devguide page, never to an announcement.

The corrections also narrowed the thesis. "Nobody can replay an agent's session" became "nobody ships one record serving both the model and the policy." "Nobody has a governance plane" became "AWS has the policy language and xAI has the principle, and neither ships both." That is a smaller claim. It is also the one that survived contact with every source.

## What the field settled

Four things, and OrgOS should stop treating any of them as work.

**The protocol layer got neutral governance before any framework converged.** MCP and A2A both sit under the Linux Foundation with published versioning. You can depend on them with confidence about their custodianship; you cannot say that of any orchestration framework.

**Stateless MCP made the pre-execute check cheap.** Retiring `initialize` and `Mcp-Session-Id` means an interceptor no longer needs session affinity. `Mcp-Method` and `Mcp-Name` travel in headers explicitly so gateways can route and authorize without parsing bodies. A policy enforcement point at the gateway became a header parse instead of a stateful proxy.

**The harness is a shipped default.** Compaction, file memory, todo state, plan/execute modes, skill loading, approval rules, OTel tracing, per-session sandboxing. Microsoft ships all of it in Agent Framework 1.0; AWS ships it managed; Mastra ships it in TypeScript under Apache 2.0.

**Approval is not authorization, and a trace store is not a ledger.** Mastra states both disclaimers in its own docs: `requireApproval` "isn't an access control — direct execution skips it," and snapshots are "deleted once the run finishes." Those two sentences define the remaining gap more precisely than any competitive analysis could.

## What the field left open

Three things, and they are the only three worth building.

**One record, two consumers.** Anthropic's ledger is model-facing. AWS's is policy-facing and has no interface at all. xAI's is stored and exposed to neither. Reconciling a bounded enforcement window with a permanent audit trail is genuine engineering: AWS's history is caller-scoped, 24-hour-capped and pruned by design; Anthropic's is durable and resumable. Those are incompatible requirements and nobody has reconciled them.

**Ledger-scope integrity as a security property.** If the governance plane reasons over history, then who may define, extend or reset that history is itself a boundary. AWS hands that authority to the governed party by accepting a caller-supplied session ID. No vendor treats the question as a security question. OrgOS should — a subtree scope over a persisted stream is not resettable by the caller, and that is the one property a budget owner actually needs.

**Adversarial review with convergence semantics.** A supervisor coordinates; a scorer grades. Neither is an adversary, and no TypeScript project models "N independent reviewers must each return NO_OBJECTION or raise a blocker that is explicitly resolved or dismissed." This is the narrowest of the three and the least contested.

## The line that matters most

Anthropic's cost figures — +23% for a verification ritual, +89% for a per-call reviewer, +55% for mandatory delegation, +11% for a booster, all with no accuracy gain — are widely read as evidence that governance is expensive. That reading inverts the finding.

What the benchmark priced was **advice given to the model about how to work**: re-check, re-read, delegate, proceed in this order. Every one of those is paid for in tokens on every ticket, forever, because the instruction lives in the context window. Deterministic pre-execution authorization does not appear in the benchmark at all. It is a boundary the model cannot cross, enforced in code it does not author, paid for once per gated action.

So the distinction the report turns on is this: **control expressed as prompt instruction is what gets measured as waste; control expressed as code outside the loop is what gets measured as governance.** The first is a UX affordance and should be documented as one. The second is the product.

There is a real constraint on the second, and it should be stated with the opportunity. Per-call deterministic gating, taken literally, rebuilds the +89% reviewer in code with network latency attached. The resolution is coarse gating at high-consequence actions only — refunds, external sends, deletions, privilege changes — with reads passing through and a single completion check at the end. A control plane that fires on every token is a hobbling harness wearing a policy engine's clothes.

## What OrgOS should conclude

Three sentences, each earned by a chapter rather than asserted.

**The ledger is the product, but not because it is rare.** Three vendors converged on "the log is not the window" from three directions, and a fourth — Mastra — ships replay while explicitly refusing to be the record: its snapshots are "deleted once the run finishes." OrgOS does not need to prove the idea; it needs to prove the combination — one record that the model can query and the policy engine can evaluate, with a scope the governed party cannot reset.

**Most of the system should be adopted, not built.** MAF's harness defaults, AgentCore's managed primitives, Mastra's durable HITL. Re-implementing compaction is a cost centre with a public reference implementation. Apache 2.0 makes "we have tool approval and replay" free to adopt and free for a competitor to match.

**One defect is load-bearing and costs a day.** `tools/pre-execute` is a type, not a hook. Until it is wired, every claim about enforcing at the action layer is false, and the architecture the report recommends is not in effect in the repository that recommends it.

The honest summary of the strategic position is that it got smaller and more defensible at the same time. A year ago an agent OS could claim to be building the loop, the memory, the sandbox and the governance. Three of those four are now free. What is left is a record, a scope invariant, and an adversarial review that converges on an objection rather than an opinion — which is a narrower brief than the design documents imply, and the only part of it that a competitor cannot download.

## What would change this conclusion

Stated so the argument is falsifiable rather than merely confident.

**A vendor shipping one ledger for both consumers.** This is the central claim. If Anthropic exposes its session to a policy engine, or AWS exposes its session history to the model as a queryable object, the unoccupied position closes. Watch those two devguide sections specifically; both vendors have the record already and neither has the interface.

**A server-minted, non-forgeable session scope from AWS.** That would close the ledger-scope finding in a single release note, and it is a small change — the Gateway already sees every request. Its absence is a design choice, not a technical limit, which is why the absence is informative.

**A published cross-framework benchmark with a real harness.** The refusal in Chapter 4 is a refusal about the current evidence, not a permanent position. A task set, a model pin, a repetition count and reported variance would make quantitative comparison legitimate.

**Longitudinal data on the 21% with mature governance.** Every adoption number in this report measures intent, scope or readiness at a point in time. If the organizations that built control boundaries first convert at materially higher rates, the causal claim the report declines to make becomes testable. That study does not exist yet.

Until one of those lands, the conclusion holds: the binding constraint is a boundary the model cannot reach, most of what surrounds it is free, and the part that is not free is a record with a scope the governed party cannot choose.
