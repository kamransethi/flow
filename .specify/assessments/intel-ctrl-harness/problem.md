# Problem Definition: Flow Intel, Flow Control and the Flow Harness work as one process

- **Slug**: intel-ctrl-harness
- **Created**: 2027-01-01
- **Inputs used**: intake.md | research.md | user input only

## Problem Statement

Flow Harness, Flow Intel and Flow Control each enforce part of the software factory but share no contract: lanes and sessions must remember on their own to query Flow Intel before claiming code facts, know whether the index matches `origin/develop`, and follow Flow's worktree/review/gate/finish rules when launched by Flow Control. The result is avoidable re-searching, stale or unverified claims, and process state (lanes, escalations, index freshness, registry drift) that Flow's durable records cannot see.

## Affected Users & Stakeholders

- **Users**: Flow coding agents (session `flow-build`/`flow-assess`/`flow-wave` and Flow Control-launched lanes) — they burn context re-searching the repo, can miss the index's CRAG guard, and can start work without the Flow Intel rule in their brief.
- **Users**: the Flow owner (Kamran) — decides what to build and relies on facts, cost rows and finish proof; today has to remember to brief Flow Intel rules and triage Flow Control escalations outside Flow.
- **Stakeholders**: Flow Harness maintainers — own the gate/finish contract and must avoid new single points of failure.
- **Stakeholders**: Flow Intel/Flow Control operators on APPSERV — own the private ops repo, index freshness and lane supervisor.

## Goals

- Every Flow development lane/brief inherits the Flow Intel protocol (query first, cite path/spec/indexed SHA, follow `found`/`weak`/`not_found` verdicts) without per-brief transcription.
- Index freshness (`indexed_develop_sha == origin/develop`) and the golden retrieval gate are visible to Flow's lifecycle, so stale retrieval or registry drift surfaces as a recorded task rather than silent risk.
- Flow-launched lanes (Flow Control or Flow's own `wave:next`) use the same worktree, review, gate, finish and record rules; lane/escalation state is visible to the next session.

## Non-Goals

- Publishing Flow Intel packages or open-sourcing its engine.
- Moving Flow Control code into the Flow repository or replacing Flow's product code.
- Making Flow depend on a remote network service for its product build or tests.
- Blocking all finishes on the golden gate while it is red.

## Success Metrics

- A newly enqueued lane prompt contains the Flow Intel protocol and its recorded indexed SHA (baseline: 0 of the last 3 lane prompts).
- `AGENTS.md`/harness docs name the Flow Intel rule and the freshness rule in one place (baseline: 0 references in `AGENTS.md`/`harness/`).
- A stale index or failed golden gate produces a visible, recorded signal during the Flow lifecycle rather than being discovered later (baseline: none; nightly failure Jan 1 went unrecorded in Flow).
- Flow Control-launched lanes execute in a Flow feature worktree and their session remains visible through a Flow handoff/record (baseline: `workdir` defaults to `/srv/dev/workspaces/Flow`; 0 link between lane state and Flow records).

## Cost of Inaction

Agents keep paying repo-sweep token costs and occasionally answer from unverified retrieval; the documented standing rule stays a sentence nobody executes; Flow Intel drift (failing golden gate, unlanded capability registry) and Flow Control lane failures/escalations accumulate outside Flow's records; the pending-merge train re-solves the same drift repeatedly.

## Open Questions

- [NEEDS CLARIFICATION: Should Flow Intel checks be advisory in briefs/gates or hard-blocking?]
- [NEEDS CLARIFICATION: Which bridge pieces belong in Flow's tracked harness vs `flow-ops-private`/`/srv/flowctl`?]
- [NEEDS CLARIFICATION: Does Flow Control replace Flow's `wave:next`/lifecycle queue or coexist with it?]
- [NEEDS CLARIFICATION: Land the capability-registry commits (`36c0ff20`/`e71cd7a5`) first?]
