# Decision: Flow Intel + Flow Control + Flow Harness work as one process

- **Slug**: intel-ctrl-harness
- **Decided**: 2027-01-01
- **Verdict**: go
- **Artifacts reviewed**: intake.md | research.md | problem.md | concept.md

## Scorecard

| Criterion | Rating | Justification |
|-----------|--------|---------------|
| Problem validity | strong | The standing Flow Intel rule is absent from AGENTS.md/harness and the last 3 lane prompts; Flow Control has no Flow Intel reference; index freshness/registry drift and lanes are invisible to Flow records. |
| Evidence strength | adequate | Direct local evidence (files, state.json, systemd, git SHAs, gate report); value estimate leans on token-saving assumption without a measured before/after. |
| Value vs. inaction | strong | Cost of inaction is repeated repo sweeps, unguarded claims, and recurring drift cleanup; Option A moves every success metric quickly. |
| Feasibility / appetite | strong | Option A is days of work in existing harness/lifecycle surfaces, no product dependency, reversible. |
| Strategic fit | strong | Matches AGENTS.md fact-check rule, software-factory model and three-machine sync protocol; keeps Flow Intel read-only and Flow Control external. |
| Risk posture | adequate | Main risks (MCP dependency, red golden gate, unlanded registry, warm-load lag) are identified and mitigated by staying advisory and landing prerequisites first. |

## Verdict & Rationale

**Go** for the thin contract (Option A), not the full orchestrator. The evidence shows the gap is a missing contract and visibility, not a missing runner: Flow's harness is self-contained and gate-enforced, Flow Intel is alpha with a currently red nightly golden gate (`capabilities-tools 0.75 < 1.0`), and Flow Control is external with known repo drift and 43 unresolved escalations. A small, advisory first slice — protocol in briefs/AGENTS, freshness signal, Flow Control lane contract, and finish-time registry hook once the unmerged capability-registry commits land — delivers the measurable benefits without coupling Flow's build to private services. Option B can be reassessed once those prerequisites are green.

## If go — Handoff to `/speckit-specify`

- **Problem**: Flow's harness, Flow Intel and Flow Control lack a shared contract, so lanes miss the Flow Intel protocol, freshness/registry drift is invisible to Flow's lifecycle, and Flow Control-launched lanes/records sit outside Flow's rules.
- **Chosen approach**: Option A — thin Flow-side contract and signals: (1) one harness rule naming Flow Intel query-first + `found`/`weak`/`not_found` protocol and freshness check; (2) brief preamble/preflight adding the protocol + indexed SHA and comparing to `origin/develop` at enqueue/start; (3) advisory freshness/golden signal in the Flow lifecycle, plus finish-time capability-registry update after the registry commits land; (4) documented Flow Control lane contract (feature worktree, review, gate, finish token, handoff).
- **In scope / out of scope**:
  - In scope: AGENTS.md/harness docs rule, brief preamble/preflight helper, advisory lifecycle signal, Flow Control lane contract doc, prerequisites (capability-registry land, nightly gate green tracking).
  - Out of scope: replacing Flow lifecycle/queue with Flow Control, moving Flow Control/Flow Intel code into Flow, publishing Flow Intel, making the golden gate blocking before it is green, triaging existing Flow Control failures/escalations.
- **Success metrics**: lane prompts carry protocol + indexed SHA; AGENTS.md/harness name the rules in one place; stale index or failed golden gate produces a recorded lifecycle signal; Flow Control lanes run in Flow worktrees and leave Flow records.
- **Carried-forward open questions**: advisory vs blocking Flow Intel checks; ownership home for the brief helper (Flow script vs flowctl); fate of `wave:next` vs Flow Control queue; sequencing of capability-registry land and nightly-gate fix.
