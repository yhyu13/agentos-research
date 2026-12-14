# Research Guide: Multi-Agent Structural Governance & Built-in Entities

This prompt is designed for agentic research to investigate how top-tier enterprise multi-agent frameworks structure their built-in entities, deterministic gates, and action boundaries.

---

```markdown
# AGENT RESEARCH PROMPT: Frontier Autonomous Multi-Agent Governance & Presets

## Objective
Investigate how production-grade autonomous agent systems (e.g., DeepSeek Harness internals, Anthropic Computer Use / Multi-Agent patterns, OpenAI Operator / Swarm enterprise forks, AutoGen Studio / Magentic-One, and LangGraph enterprise orchestrators) construct their built-in reviewer agents, expert panels, and department councils. 

Specifically, examine how these systems move beyond "naive natural language prompt personas" into deterministic, code-enforced, and schema-driven structural entities.

---

## Key Investigation Dimensions

### 1. Structure of Built-in Specialists (L2 Equivalent)
- How do state-of-the-art frameworks physically isolate an expert's capability?
- Do they rely on system prompt instructions ("You are a security auditor, do not touch UI"), or do they enforce strict tool sandboxing at the runtime engine level?
- What is the schema format for defining an expert preset? (Analyze declarative manifests like YAML/JSON vs programmatic Cordis/TypeScript Service registrations).

### 2. Multi-Agent Panel & Debate Mechanics (L3 Equivalent)
- How do leading architectures implement "blind reviews" to prevent sycophancy and cascade bias (where Agent B simply agrees with Agent A)?
- What mechanisms are used to terminate agent debates? 
- Identify concrete implementations of tri-state convergence (e.g., converting subjective critiques into structured, actionable Blockers: Resolved vs Confirmed Risk vs Pedantic Objection).

### 3. Cross-Department Arbitration & Council Governance (L4 Equivalent)
- How are veto rights implemented? (e.g., Security or Legal compliance terminating a pipeline regardless of business priority).
- How do systems solve the "Session Evasion" vulnerability, where an agent or caller resets its session ID to bypass rate limits or budget breakers?
- How is lineage-scoped inheritance structured across subagent trees?

### 4. Hierarchical Workspace & Communication Topology
- How do multi-tenant and multi-project agent systems organize nested workspaces? (Folder-based hierarchy, max recursion depth, file sandboxing).
- How do sibling sessions and parent-child sessions communicate without causing context blowout or circular deadlock? (Topic buses, event streams, RPC protocols).

---

## Deliverables & Evidence Requirements
1. **Primary Source Code/Doc Extracts**: Provide concrete code snippets, configuration schemas (YAML/JSON), or internal hook signatures showing the exact seam where policies are evaluated.
2. **Deterministic vs Stochastic Matrix**: Clearly delineate what part is handled by LLM reasoning (prompts) versus what part is guaranteed by deterministic host code (runtime hooks, exit codes, AST linters).
3. **Actionable Recommendations for OrgOS / DSH**: Propose exact YAML schema definitions and Cordis service hook interfaces that OrgOS can directly adopt for:
   - `L1_self_audit_kernel`
   - `L2_expert_presets`
   - `L3_blind_panel`
   - `L4_council_bus`
```
