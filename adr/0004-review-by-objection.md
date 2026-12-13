# ADR 0004 — Review by objection, not by persona

- **Status:** Accepted
- **Date:** 2026-12-13
- **Deciders:** OrgOS architecture
- **Evidence:** [Ch.2](../docs/02-dual-plane.md), [Ch.5](../docs/05-orgos-decisions.md)

## Context

L3 defines a three-way blind panel built from three expert personas: security
auditor, minimalist advocate, architecture reviewer
(`src/l2-preset/expert.ts`). The panel is the repo's central differentiator
claim.

Two independent lines of evidence argue against the persona framing.

**First, the measured one.** Anthropic found that *mandating* delegation to a
specialist subagent raised cost per ticket by ~55% over merely making the
specialist available, because the specialist ran its own lookups and the main
agent often duplicated them anyway. More directly on point: "across several
enterprise deployments, a single agent using skills to manage its context often
outperformed a pre-defined team of specialist sub-agents", and the resulting
guidance is to "avoid fixed sub-agent roles (e.g. roles that mirror your org
chart)"
([Anthropic, 2026](https://claude.dev/blog/unhobbling-agent-harnesses/)).
A security auditor / minimalist / architect triad is, structurally, an org chart.

**Second, the implementation one.** The panel is not physically isolated. It
constructs three in-process context objects with `history: [proposal]`
(`src/l3-panel/blind-panel.ts`), and the file's own header says it "Emulates
`ctx.subagents.startContinuable()` with isolated contexts". `isContextLeaked` is
a field on the result, not a control that prevents leakage. So the current design
pays the conceptual cost of persona specialization without obtaining the
collision-resistance that blind review is supposed to provide.

What the evidence does **not** condemn is adversarial review itself. The measured
anti-patterns are per-call review, intermediate-stage review, and *mandatory
fact-finding* delegation. Reviewing a *decision* once, before committing to it,
is a different activity and is not in the measured set.

## Decision

Redefine the panel unit from **persona** to **objection**. A reviewer is
declared by the objection it is obligated to raise, not by a job title:

| Reviewer | Obligated objection |
|---|---|
| Boundary | "This crosses a trust, data, or permission boundary." |
| Irreversibility | "This cannot be undone, or its undo is more expensive than its value." |
| Assumption | "This is only true if an unstated condition holds." |

Rules:

1. Review triggers on **decision classes**, not on steps: irreversible action,
   external claim, architecture commitment, spend above threshold.
2. Never on fact-finding, never per tool call, never per intermediate stage.
3. Reviewers receive the proposal and the required objection, **not** a persona
   and not each other's outputs.
4. A reviewer may return `NO_OBJECTION`. Silence is a valid result and must be
   cheap. Convergence requires either all `NO_OBJECTION` or all raised blockers
   explicitly resolved or dismissed-with-reason.

## Consequences

**Positive**
- Aligns with measured guidance instead of fighting it.
- Objections are testable: each one maps to a falsifiable question, so a panel
  run can be unit-tested against known-bad proposals.
- Cheaper than persona review, because a reviewer with nothing to say returns
  immediately instead of producing a persona-flavored opinion.

**Negative**
- Loses the rhetorical appeal of "we have a security expert". The claim becomes
  narrower and more defensible — a trade the evidence supports but which is
  less marketable.
- Requires defining the decision-class taxonomy before the panel is useful
  (same dependency as ADR 0001).
- True isolation still requires real subagent processes. Until that exists, the
  panel is a structured critique, and the report must not call it blind review.
  This ADR does **not** make the current implementation isolated.

## Verification

- A test feeds a known-bad proposal (deletes a directory without confirmation)
  and asserts the Irreversibility reviewer raises a blocker.
- A test feeds a benign proposal and asserts all three reviewers return
  `NO_OBJECTION` with no model call beyond the review itself.
- The word "blind" is removed from user-facing descriptions until process-level
  isolation exists.
