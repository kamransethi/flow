# Idea Intake: Make FlowIntel, FlowCtrl and the Flow harness work together

- **Slug**: intel-ctrl-harness
- **Created**: 2027-01-01
- **Source**: pasted text (owner message in OpenCode session)
- **Type**: improvement

## Idea (as captured)

> FlowIntel, Flow Ctrl and the software harness in Flow need to work together it seems - assess

Preceded in the same session by the owner asking whether FlowIntel and FlowCtrl should become part of the development process, starting all development from APPSERV.

## Restated

Wire FlowIntel (the local read-only knowledge index and its MCP server) and FlowCtrl (`flowctl`, the multi-machine lane queue and supervisor) into the Flow repository's agent harness so that assessment briefs, lane execution, gates and finish records use the same retrieval, freshness and queue rules instead of relying on unwritten conventions in private repos.

## Origin & Context

- **Raised by**: Kamran (Flow owner)
- **Trigger**: Session discussion on 2027-01-01 of how FlowIntel and FlowCtrl relate to Flow's SDLC; FlowIntel facts are already mandated in spirit by `AGENTS.md § STOP` ("fact-check the ask"), but neither FlowIntel nor FlowCtrl is referenced by the harness, `AGENTS.md`, or the lane briefs FlowCtrl launches.

## First-Glance Unknowns

- [NEEDS CLARIFICATION: Should FlowIntel be advisory in briefs/gates or a hard blocking gate (the nightly golden gate is currently red — `capabilities-tools 0.75 < 1.0`)?]
- [NEEDS CLARIFICATION: Does FlowCtrl stay an external private tool, or should a thin Flow-side contract/doc make it first-class without moving its code into the Flow repo?]
- [NEEDS CLARIFICATION: Which parts belong in Flow's tracked harness (rules, lints, scripts) versus the private `flow-ops-private` / `/srv/flowctl` operational repos?]
- [NEEDS CLARIFICATION: Should Flow's own `wave:next`/lifecycle queue remain alongside FlowCtrl's queue, or does FlowCtrl supersede it for owner-directed work?]
