# 00 — Method, evidence standards, and how to read this repo

## Why this repo exists

OrgOS/AgentOS is a bet that the durable unit of enterprise AI is not the
model call, and not the "workflow", but the **operating envelope around the
model** — its hooks, its permissions, its reviewers, its ledger, and the
projection of its execution state.

That bet is testable. This repo collects the evidence for and against it:
what the market actually bought in 2025–2026, what the frontier labs and
hyperscalers converged on, what the open-source ecosystem proved, and what
those findings imply for the L1–L4 stack in the parent repo.

It is deliberately not a vendor roundup. A roundup would let you copy
features. The intent here is to let you **stop building things that are
already commoditized** and **defend the two or three things that are not**.

## Evidence tiers

Every claim in `docs/` carries a tier. Tiers describe the *kind* of
evidence, not its truth.

| Tier | Kind | Examples | How we treat it |
|---|---|---|---|
| 1 | Primary, first-party, or peer-reviewed | Gartner press releases, vendor engineering blogs, arXiv, official specs, product docs | Citable as fact within its stated scope |
| 2 | Reputable secondary or self-reported ecosystem data | AAIF member survey, framework maintainer blogs, analyst summaries | Citable, but state the sampling bias |
| 3 | Aggregators, contributor columns, community posts | Pricing roundups, Forbes Councils, Tencent Cloud Community | Directional only. Never the sole support for a load-bearing claim |
| — | Unverified | Anything we saw only as a snippet | Must be labelled. Should not appear in `docs/` at all |

`data/sources.yaml` is the machine-readable ledger. If a citation is not in
that file, it is not a source — it is a claim.

## ⚠ Retrieval integrity: entity substitution in fetched pages

This research was conducted through a retrieval layer that **substitutes
entity names inside fetched text**. It was observed independently by two
researchers on the same document set:

- xAI / Grok product documentation rendered with `xAI` as **"SpaceXSI"**, and
  with infrastructure attributed to `Cursor` (`cursorvm.com`, "sign in with
  your Cursor account", "Cursor's backend") including in sentences describing
  Grok Bot's own architecture.
- A `cursor.com/docs/grok-bot/...` path returned the full xAI Grok Bot security
  overview under the title "Security Overview | SpaceXSI Docs".

**Consequences for anyone reading this repo:**

1. **No quote in `docs/` reproduces a substituted entity name.** Where a source
   was retrieved through this layer, the surrounding prose paraphrases and cites
   the URL; the vendor's own name is restored, and no sentence is presented as
   verbatim if it may have been rewritten in transit.
2. **Quotes marked `verified: fetched` are trustworthy only up to this hazard.**
   The ledger distinguishes `fetched`, `search-index`, and `search-only`
   precisely so a reader can see which claims passed through the least reliable
   path.
3. **The architectural substance survived the corruption** — harness outside the
   microVM, credentials unreachable by the model, per-member isolation, policy
   enforced independent of the model. Those are consistent across multiple
   independent excerpts and cannot be an artifact of name substitution. The
   *attribution detail* is what is suspect, not the *control model*.
4. **Before any external publication, re-fetch every `search-index` source with
   a clean client.** This is the one editorial task that cannot be skipped.

This note exists because a report about governance inference that quietly
publishes corrupted primary sources would undermine its own argument. The
hazard is documented rather than hidden.

## ⚠ Documentation drift: a quote is only good for a date

A related hazard surfaced late and is worth more than the substitution one,
because it affects sources you *can* read cleanly.

Two archived versions of the same xAI page, six weeks apart, differ in a way
that changes the claim's category:

- September 2026: "The value is masked and is not added to the conversation."
- October 2026: "The value is masked, is not added to the conversation, **and
  is not shown to the model**."

The October revision also adds that the Bot "doesn't type credentials and
doesn't see your password." A **UI-level** property became a
**model-boundary** property in six weeks, with no announcement.

**Rules that follow:**

1. **A quote without a retrieval date is unsafe even when it is accurate.**
   Ledger entries for volatile hosts (vendor security docs especially) carry a
   `published` or retrieval date wherever one could be established.
2. **Cite the headline for the architecture and the FAQ for the limits, and do
   not let either stand for the other.** Every vendor teardown in Chapter 3
   states a clean model in one document and qualifies it several sections
   later in another. Reading only one produces a wrong teardown.
3. **Prefer a devguide page to an announcement.** The pattern across five
   chapters: the launch post describes intent, the reference page describes
   behaviour, and where they disagree the reference page is right.

## The three corrections this report made to itself

Recorded here rather than quietly edited, because the pattern is a finding:

| Chapter | Original claim | Corrected to | What corrected it |
|---|---|---|---|
| 3 | xAI publishes no harness internals | xAI documents four trust boundaries, harness outside the per-member microVM, credential indirection, pre-model blocking | `docs.x.ai/grok-bot/security` |
| 4 | TypeScript has almost nothing in governance | Mastra ships pre-execution approval, durable suspend/resume, replay; Microsoft ships `agent-governance-typescript` | `mastra.ai` docs, one URL |
| 5 | An addressable replayable ledger is rare | AWS keeps one; it is a precondition for temporal policy | AgentCore temporal-policy devguide |

Each came from reading a primary source more closely than the secondary
coverage had. None came from a launch post. The convergent lesson: **in this
category, security and policy documentation is materially better than the
reporting on it**, and a teardown built from announcements will be wrong about
the control plane in particular.

## Confidence labels used inline

- **Established** — multiple independent tier-1 sources agree. Safe to build on.
- **Contested** — credible sources disagree, or the measurement is definition-dependent.
- **Single-source** — one tier-1 source, no corroboration. Interesting, not decisive.
- **Vendor claim** — asserted by a party with a commercial interest. Report it as such.

## Deliberate anti-patterns in this repo

These are refusals, and they are load-bearing:

1. **No market-size averaging.** Gartner's narrow "AI Agents and Assistants"
   line and the widely recirculated ~$200B agentic figure differ by roughly
   6.7×. Averaging them would produce a number that is wrong under both
   definitions. We present the spread and explain it instead.
2. **No fabricated benchmarks.** There are no credible cross-framework
   cost-per-task benchmarks in the public record. Framework comparison in
   `docs/` is structural, not numeric. If you need numbers, run an eval.
3. **No "95% of pilots fail" without a caveat.** The MIT NANDA figure is
   ubiquitous in 2026 commentary, but we could not locate the primary
   report. It is cited as widely-reported, not as verified.
4. **No vendor architecture claims presented as internals.** WorkBuddy and
   Grok are described from public documentation. Where the docs stop, we
   say the docs stop.

## The two questions every chapter answers

Each chapter closes with a short block:

```
### What this changes for AgentOS
Adopt / Differentiate / Drop — one line each.
```

If a chapter cannot fill that block, it does not belong in the report.

## Repo layout

```
research/
├── README.md                  # entry point, executive summary
├── docs/
│   ├── 00-method.md           # this file
│   ├── 01-*.md … 05-*.md      # chapters
│   └── 06-conclusion.md
├── data/
│   └── sources.yaml           # source ledger
├── adr/
│   └── NNNN-*.md              # architecture decisions this research triggered
└── scripts/
    └── attach-submodule.sh    # wire this repo into the AgentOS home repo
```

## Currency

Assembled December 2026. The agent market moved faster in the preceding
twelve months than in the prior three years combined. Every 2026-dated
claim is dated inline in the prose, not just in the ledger, because a
reader in six months needs to know which half of the picture has rotted.
