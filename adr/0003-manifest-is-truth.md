# ADR 0003 — The organization manifest is the single source of truth

- **Status:** Accepted
- **Date:** 2026-12-13
- **Deciders:** OrgOS architecture
- **Evidence:** [Ch.5](../docs/05-orgos-decisions.md)

## Context

There are two disconnected descriptions of the same organization:

**`orgos.yaml`** declares
```yaml
resources:
  agents:
    - agents/red-team-reviewer
    - agents/minimalist-advocate
    - agents/security-auditor
    - agents/sdd-synthesizer
  councils:
    - councils/adversarial-board
```

**`src/l2-preset/expert.ts`** hardcodes three presets as TypeScript constants:
`SECURITY_EXPERT`, `MINIMALIST_EXPERT`, `ARCHITECTURE_EXPERT`, each with
`allowedTools` and `deniedTools` arrays.

Four declared, three implemented, no names in common beyond two, and nothing
compares them. The manifest is documentation; the runtime reads code. Any
consumer of `orgos.yaml` — a registry, a marketplace, an installer, another
harness — will load an organization that does not exist.

This matters more than it looks. The whole premise of OrgOS as an *organization
platform* is that an organization is a portable, installable artifact. An
artifact whose manifest and implementation can silently disagree is not
portable. And the near-term commercial pressure pushes the same way: pricing in
this market has moved off seats toward outcome and usage meters
([Specky, 2026](https://www.specky.space/blog/per-seat-pricing-is-dying-pricing-ai-agents)),
which means every organization needs its cost and permission envelope declared
in data, not in code, to be priced and audited.

## Decision

1. `orgos.yaml` becomes the **single source of truth** for members, councils,
   workflows, and per-agent tool policy.
2. `ExpertPreset` becomes a **loaded** type, not a set of constants. Presets are
   parsed from manifest entries at startup.
3. A validation test asserts, for every `resources.agents` path:
   - the path exists and parses
   - `allowedTools` is non-empty
   - `deniedTools` is declared (explicitly empty is allowed, absent is not)
   - every `allowedTools` entry is a tool the harness actually exposes
   - the declared agent id is unique
4. `deniedTools` wins over `allowedTools` on conflict, and the conflict is
   reported as an error rather than resolved silently.

## Consequences

**Positive**
- A half-day of work converts a documentation claim into an enforced invariant.
- Makes the organization installable, diffable, and reviewable in a PR.
- Gives L4 budget and L2 policy a common declarative home.

**Negative**
- Startup now has a failure mode: a malformed manifest prevents the plugin from
  loading. This is correct but needs a clear error message and a
  `--allow-partial` escape hatch for development.
- Tool names in YAML become a coupling to the harness's tool surface; a renamed
  tool becomes a startup error. Mitigated by the validation message naming the
  offending agent and tool.

## Alternatives considered

- **Generate TypeScript from YAML at build time.** Rejected for now: adds a
  codegen step and a stale-artifact failure mode, for no benefit over runtime
  parsing of a small file.
- **Keep constants, generate the manifest from them.** Rejected: it inverts the
  dependency and makes the artifact a build output rather than a source. The
  manifest must be the thing a human edits.

## Verification

- `test/l2-manifest-parity.test.ts` fails if `orgos.yaml` names an agent with no
  loadable preset, or a preset exists that the manifest does not declare.
- Removing `agents/security-auditor` from the manifest causes exactly one test
  failure naming that agent.
