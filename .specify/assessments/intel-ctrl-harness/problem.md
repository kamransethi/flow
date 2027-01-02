# Problem Definition: FlowIntel, FlowCtrl and the Flow harness work as one process

- **Slug**: intel-ctrl-harness
- **Created**: 2027-01-01
- **Inputs used**: intake.md | research.md | user input only

## Problem Statement

Flow's agent harness, FlowIntel and FlowCtrl each enforce part of the software factory but share no contract: lanes and sessions must remember on their own to query FlowIntel before claiming code facts, know whether the index matches `origin/develop`, and follow Flow's worktree/review/gate/finish rules when launched by FlowCtrl. The result is avoidable re-searching, stale or unverified claims, and process state (lanes, escalations, index freshness, registry drift) that Flow's durable records cannot see.

## Affected Users & Stakeholders

- **Users**: Flow coding agents (session `flow-build`/`flow-assess`/`flow-wave` and FlowCtrl-launched lanes) — they burn context re-searching the repo, can miss the index's CRAG guard, and can start work without the FlowIntel rule in their brief.
- **Users**: the Flow owner (Kamran) — decides what to build and relies on facts, cost rows and finish proof; today has to remember to brief FlowIntel rules and triage FlowCtrl escalations outside Flow.
- **Stakeholders**: Flow harness maintainers — own the gate/finish contract and must avoid new single points of failure.
- **Stakeholders**: FlowIntel/FlowCtrl operators on APPSERV — own the private ops repo, index freshness and lane supervisor.

## Goals

- Every Flow development lane/brief inherits the FlowIntel protocol (query first, cite path/spec/indexed SHA, follow `found`/`weak`/`not_found` verdicts) without per-brief transcription.
- Index freshness (`indexed_develop_sha == origin/develop`) and the golden retrieval gate are visible to Flow's lifecycle, so stale retrieval or registry drift surfaces as a recorded task rather than silent risk.
- Flow-launched lanes (FlowCtrl or Flow's own `wave:next`) use the same worktree, review, gate, finish and record rules; lane/escalation state is visible to the next session.

## Non-Goals

- Publishing FlowIntel packages or open-sourcing its engine.
- Moving FlowCtrl code into the Flow repository or replacing Flow's product code.
- Making Flow depend on a remote network service for its product build or tests.
- Blocking all finishes on the golden gate while it is red.

## Success Metrics

- A newly enqueued lane prompt contains the FlowIntel protocol and its recorded indexed SHA (baseline: 0 of the last 3 lane prompts).
- `AGENTS.md`/harness docs name the FlowIntel rule and the freshness rule in one place (baseline: 0 references in `AGENTS.md`/`harness/`).
- A stale index or failed golden gate produces a visible, recorded signal during the Flow lifecycle rather than being discovered later (baseline: none; nightly failure Jan 1 went unrecorded in Flow).
- FlowCtrl-launched lanes execute in a Flow feature worktree and their session remains visible through a Flow handoff/record (baseline: `workdir` defaults to `/srv/dev/workspaces/Flow`; 0 link between lane state and Flow records).

## Cost of Inaction

Agents keep paying repo-sweep token costs and occasionally answer from unverified retrieval; the documented standing rule stays a sentence nobody executes; FlowIntel drift (failing golden gate, unlanded capability registry) and FlowCtrl lane failures/escalations accumulate outside Flow's records; the pending-merge train re-solves the same drift repeatedly.

## Open Questions

- [NEEDS CLARIFICATION: Should FlowIntel checks be advisory in briefs/gates or hard-blocking?]
- [NEEDS CLARIFICATION: Which bridge pieces belong in Flow's tracked harness vs `flow-ops-private`/`/srv/flowctl`?]
- [NEEDS CLARIFICATION: Does FlowCtrl replace Flow's `wave:next`/lifecycle queue or coexist with it?]
- [NEEDS CLARIFICATION: Land the capability-registry commits (`36c0ff20`/`e71cd7a5`) first?]
