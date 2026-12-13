# 1. Enterprise Agent Adoption Economics in 2026: The Intent-to-Production Gap, Broken Market Sizing, and the Shift to Outcome-Based Pricing

### The gap is three measurements, not one contradiction

Gartner's 2026 CIO and Technology Executive Survey found that 17% of organizations have deployed AI agents and more than 60% expect to within two years — the most aggressive adoption curve among all emerging technologies the survey measures. Agentic AI sits at the Peak of Inflated Expectations, and the stack beneath the headline is steeper: 42% plan to deploy within twelve months, 22% in the year after ([Hype Cycle for Agentic AI 2026](https://www.gartner.com/en/articles/hype-cycle-for-agentic-ai)).

McKinsey reports the same market from the far side of the pilot. Sixty-two percent of respondents are experimenting with agents, but only 23% are scaling one *anywhere*, and in no single business function does more than 10% report scaling ([The State of AI: Global Survey 2025](https://www.mckinsey.com/StateofAIReport); n=1,993, 105 countries, June–July 2025). Even IT, the deepest function measured, splits 8% scaling against 2% fully scaled. The 62% is 39% experimenting plus 23% scaling; the common gloss — "62% are experimenting" — overstates commitment.

Deloitte's 2026 survey of 3,235 IT and business leaders across 24 countries adds the third axis: 74% expect to be using agents at least moderately by 2027, while only 21% have a mature governance model, and roughly 80% lack the three things that make governance real — defined decision boundaries, real-time monitoring, and audit trails ([Agentic AI is scaling faster than guardrails](https://www.deloitte.com/us/en/insights/topics/emerging-technologies/ai-agents-scaling-faster.html)).

These are not in conflict. They measure different objects: **stated intent** (Gartner), **realized scope** (McKinsey), **control readiness** (Deloitte). As one funnel, they say demand is near-universal, conversion is narrow, and the binding constraint is not appetite. Forrester reaches the same place from a fourth instrument: three-quarters adopt, but few have agents in meaningful production beyond "agentish" chatbots ([The State of Agentic AI, 2026](https://www.forrester.com/blogs/the-state-of-agentic-ai-in-2026-companies-are-chasing-few-are-catching/)). Plan against McKinsey's ≤10%: the observed ceiling on agents reaching steady-state operation in any one function, an order of magnitude below what intent implies. Gartner's chart puts agents 2–5 years from mainstream and leaves them at the Peak for a second cycle — both figures by way of secondary readings, since the public summary publishes no per-profile timelines.

### "40% canceled" is a governance statistic wearing a technology costume

Gartner predicts over 40% of agentic AI projects will be canceled by the end of 2027, citing escalating costs, unclear business value, and inadequate risk controls ([Gartner, June 2025](https://www.gartner.com/en/newsroom/press-releases/2025-06-25-gartner-predicts-over-40-percent-of-agentic-ai-projects-will-be-canceled-by-end-of-2027)). None of those three causes is "the model could not do the work." The analyst behind the forecast put it plainly: most agentic projects "are early stage experiments or proof of concepts that are mostly driven by hype and are often misapplied."

**Canceled is not the same as technically failed.** A cancellation is a funding decision taken by a buyer, frequently before the technical question has been settled either way.

The counterweight has an obvious bias. In the 2026 AAIF Member Pulse Survey, 51% of respondents run agentic AI in production at scale and 89% use or are evaluating MCP ([AAIF turns one](https://aaif.io/blog/aaif-turns-one-the-people-building-the-internet-of-agents)). That sample is the 310 organizations that joined a standards body in its first year, self-selected on having already committed to open agent infrastructure: an existence proof of the upper tail, not a population estimate.

The MIT NANDA claim — that 95% of enterprise generative AI pilots produced no measurable P&L impact — is **widely reported but could not be verified to a primary source** here. A PDF purporting to be *The GenAI Divide: State of AI in Business 2025* circulates at a third-party host ([mlq.ai](https://mlq.ai/media/quarterly_decks/v0.1_State_of_AI_in_Business_2025_Report.pdf)); it could not be opened, and no MIT-hosted copy was located. Two cautions apply even if authentic: the study examined custom enterprise generative AI systems, not agents, so applying it to agentic projects is a category error; and its own diagnosis was a *learning* gap, not a capability gap.

The net position is that the distribution is bimodal, not uniformly bad. Failure concentrates in projects launched without governance. Deloitte's ~80% figure is not adjacent to Gartner's cancellation forecast — it is the mechanism behind it.

### The market sizing does not reconcile, and that is the finding

Gartner's November 2026 forecast puts "AI Agents and Assistants" at $30B in 2026 rising to $67B in 2027, inside total AI spending of $2.746T growing to $4.050T ([Gartner, November 2026](https://www.gartner.com/en/newsroom/press-releases/2026-11-12-gartner-forecasts-artificial-intelligence-infrastructure-spending-to-represent-59-percent-of-total-global-artificial-intelligence-spending-in-2027)). Agents are about 1.1% of AI spend, against $458B of AI software the same year. Infrastructure is 57% of the 2026 total and 59% of 2027's.

Two months earlier the same publisher had that line at $29.2B and $65.5B, inside totals of $2.67T and $3.64T ([Gartner, September 2026](https://www.gartner.com/en/newsroom/press-releases/2026-09-16-gartner-forecasts-worldwide-ai-spending-to-grow-49-point-5-percent-in-2026)). The revision is small; the reason for it is not. That release states Gartner "separated cross-functional agents and assistants from AI software and added consumer agents and assistants into the AI spending forecast." The category was redefined between quarters, not merely re-estimated — so any series spanning the two forecasts compares two different objects.

Against this sits a number that circulates far more widely than either: **agentic AI spending of $201.9B in 2026, up 141% year over year, attributed to Gartner**. It appears in a May 2026 vendor analysis citing a January 2026 Gartner forecast ([AgentMarketCap](https://agentmarketcap.ai/blog/2026/05/25/enterprise-agentic-ai-spending-201b-cio-budget-carve-out)) and is recirculated by aggregators. No Gartner release or gartner.com page publishing it could be located. It is 6.7× Gartner's own published agent line for the same year.

We will not average these and we will not pick one quietly. The spread is definitional, from at least three independent sources. **What counts as an agent** — a development platform, an agentic feature inside an incumbent's product, and a consumer assistant are three revenue pools, and Gartner moved its own boundary mid-year. **Whether infrastructure is bundled** — with 59% of 2027's total in infrastructure, any figure attributing inference to agents becomes elastic enough to justify almost any number. **Whether per-token inference is double-counted** — a token billed once at the model layer and again inside a per-resolution price is the same dollar summed twice.

Notice how the $201.9B survives scrutiny: its implied growth rate is close to Gartner's own fastest-growing published line, which grows 123% into 2027. The rate is plausible; the base is not. That is the most durable form of a bad statistic — the plausible component inoculates the implausible one. The consequence is to stop sizing the category and start sizing the budget holder. The decision-relevant comparison is the agent line at ~$30B against $458B of AI software — which is also where Gartner's September release locates real buying behaviour: vendors "are rapidly embedding agentic AI within their existing products."

### Agent washing: the label stopped carrying information

Gartner estimates only about 130 of the thousands of vendors calling themselves agentic are real; the rest mostly rebrand assistants, RPA, and chatbots ([Gartner](https://www.gartner.com/en/newsroom/press-releases/2025-06-25-gartner-predicts-over-40-percent-of-agentic-ai-projects-will-be-canceled-by-end-of-2027)).

For a buyer, the category word has stopped doing procurement work: the question shifts from "is this an agent?" — which every vendor answers yes to — to "show me the record of what it actually did." For a builder, you cannot differentiate on the noun: a demo is exactly what a rebranded chatbot can produce.

### Pricing has left the seat, and the reason is architectural

Published list prices for a comparable unit of work now span 4×: HubSpot's Breeze Customer Agent at $0.50 per resolved conversation (cut from $1.00 on 14 April 2026) ([HubSpot](https://www.hubspot.com/company-news/hubspots-customer-agent-and-prospecting-agent-now-you-pay-when-the-task-is-complete)); Intercom's Fin at $0.99 per outcome ([Intercom](https://www.intercom.com/pricing)); Zendesk at $1.50 committed and $2.00 pay-as-you-go per automated resolution ([Zendesk](https://www.zendesk.com/pricing/), [cross-checked](https://www.specky.space/blog/per-seat-pricing-is-dying-pricing-ai-agents)); and Salesforce's Agentforce at $2.00 per conversation, or $0.10 per action via Flex Credits at $500 per 100,000, alongside a $125/user/month unmetered add-on ([Salesforce](https://www.salesforce.com/agentforce/pricing/)).

Bessemer puts AI gross margins at 50–60% against 80–90% for classic SaaS, and names the mechanism: "Every AI query incurs real compute costs" ([The AI pricing and monetization playbook](https://www.bvp.com/atlas/the-ai-pricing-and-monetization-playbook)).

The chain runs like this. A seat is a fixed price against a variable cost, so margin becomes a function of how much the customer talks — and the heavy user, free revenue in classic SaaS, becomes the least profitable account. A seat cannot price the work. Outcome pricing repairs the alignment by charging only for completed work, shifting variance onto the vendor, who now absorbs every failed attempt. To survive that, the vendor must bound the cost of each attempt — which is why every outcome-priced vendor needs a token-budget breaker.

This is already shipped, not forecast. Intercom's pricing page advertises "Spending limits and alerts keep your costs predictable," paired with "Never pay if Fin can't answer" — a refund policy that only works if someone can prove the failure. Gartner's October 2026 Hype Cycle recommends the same controls by name: "intelligence tiering," "dynamic session budgets with circuit breakers," and "cross-vendor automated cost controls" ([Gartner AI Hype Cycle 2026](https://www.gartner.com/en/articles/hype-cycle-for-artificial-intelligence)).

Here is where pricing stops being a finance question. A budget ceiling enforced after the fact is a report, not a control — by the time the invoice exists, the tokens are spent. A ceiling that protects margin must be evaluated *before* the action executes, at the same boundary where you decide whether the agent may call the tool at all. Cost governance and permission governance converge on one hook. And the artifact that adjudicates a per-resolution invoice — including a refund for a reopened conversation — is the same record that proves what the agent did.

### What this changes for AgentOS

**Adopt** — Make per-task budget headroom a deterministic check on the L1 hook surface, evaluated in `tools/pre-execute` before the call, not a dashboard after it. ADR 0001 already reserves "budget headroom" there; Gartner's "dynamic session budget with circuit breaker" is the name a buyer will recognise for what that hook does.

**Differentiate** — Position the ledger as the outcome-pricing substrate, not an audit by-product: it is the only artifact that can settle a per-resolution invoice, or a reopened-conversation refund, without a human reconstructing the session. Every vendor moving to outcome pricing acquires this dependency whether or not they build the record.

**Drop** — The category label and the TAM slide. Roughly 130 of thousands of self-described agentic vendors are real; "agent" is not a moat, and a market-size claim is not a capability.

---

### Key findings

- **The three headline adoption numbers measure different things and reconcile cleanly.** Intent (Gartner: 17% deployed, >60% within two years), realized scope (McKinsey: 23% scaling anywhere, ≤10% in any function), and control readiness (Deloitte: 21% mature governance) are not contradictory. The planning number is ≤10%.
- **Cancellation is a buyer decision, not a capability verdict.** Gartner's >40%-canceled forecast names cost, unclear value, and risk controls — none of them model capability.
- **The upper tail is real but self-selected.** 51% of AAIF member respondents run agents in production at scale; that is an existence proof, not a population estimate.
- **Gartner redefined its own agent category between Q2 and Q3 2026**, separating cross-functional agents out of AI software and adding consumer agents. Its own line moved $29.2B → $30B for 2026.
- **The widely circulated $201.9B "Gartner agentic spend" figure is untraceable to a Gartner primary** and is 6.7× Gartner's own published agent line. Its growth rate is plausible; its base is not.
- **Outcome pricing is a direct consequence of inference sitting in COGS**, and it obliges every vendor to ship a spend breaker — which makes cost governance a pre-execution architectural control.

### Data summary

| Metric | Value | Source |
|---|---|---|
| Orgs with agents deployed / intending within 2 yrs | 17% / >60% (42% within 12 mo, 22% in yr 2) | [Gartner](https://www.gartner.com/en/articles/hype-cycle-for-agentic-ai) |
| Experimenting vs scaling an agent anywhere | 62% (39% experimenting + 23% scaling) / 23% | [McKinsey](https://www.mckinsey.com/StateofAIReport) |
| Scaling agents in any single function | ≤10% (IT: 8% scaling, 2% fully scaled) | [McKinsey](https://www.mckinsey.com/StateofAIReport) |
| Expect agent use by 2027 / mature governance now | 74% / 21% (n=3,235, 24 countries) | [Deloitte](https://www.deloitte.com/us/en/insights/topics/emerging-technologies/ai-agents-scaling-faster.html) |
| Agentic projects canceled by end-2027 | >40% | [Gartner](https://www.gartner.com/en/newsroom/press-releases/2025-06-25-gartner-predicts-over-40-percent-of-agentic-ai-projects-will-be-canceled-by-end-of-2027) |
| Members running agents in production at scale | 51% (self-selected, 310 member orgs) | [AAIF](https://aaif.io/blog/aaif-turns-one-the-people-building-the-internet-of-agents) |
| "AI Agents and Assistants" spend | $30B (2026) → $67B (2027) | [Gartner](https://www.gartner.com/en/newsroom/press-releases/2026-11-12-gartner-forecasts-artificial-intelligence-infrastructure-spending-to-represent-59-percent-of-total-global-artificial-intelligence-spending-in-2027) |
| Total AI spend | $2.746T (2026) → $4.050T (2027); infra 57%/59% | [Gartner](https://www.gartner.com/en/newsroom/press-releases/2026-11-12-gartner-forecasts-artificial-intelligence-infrastructure-spending-to-represent-59-percent-of-total-global-artificial-intelligence-spending-in-2027) |
| Same line, prior forecast | $29.2B → $65.5B; totals $2.67T → $3.64T | [Gartner](https://www.gartner.com/en/newsroom/press-releases/2026-09-16-gartner-forecasts-worldwide-ai-spending-to-grow-49-point-5-percent-in-2026) |
| Untraceable agentic spend figure | $201.9B (2026), +141% — no Gartner primary located | [secondary](https://agentmarketcap.ai/blog/2026/05/25/enterprise-agentic-ai-spending-201b-cio-budget-carve-out) |
| Real agentic vendors | ~130 of thousands | [Gartner](https://www.gartner.com/en/newsroom/press-releases/2025-06-25-gartner-predicts-over-40-percent-of-agentic-ai-projects-will-be-canceled-by-end-of-2027) |
| Price per resolved outcome / conversation | $0.50 HubSpot · $0.99 Intercom · $1.50–$2.00 Zendesk · $2.00 Salesforce | [HubSpot](https://www.hubspot.com/company-news/hubspots-customer-agent-and-prospecting-agent-now-you-pay-when-the-task-is-complete), [Intercom](https://www.intercom.com/pricing), [Zendesk](https://www.zendesk.com/pricing/), [Salesforce](https://www.salesforce.com/agentforce/pricing/) |
| AI vs classic SaaS gross margin | 50–60% vs 80–90% | [Bessemer](https://www.bvp.com/atlas/the-ai-pricing-and-monetization-playbook) |

---
