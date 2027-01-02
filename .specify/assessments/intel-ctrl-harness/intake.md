# Idea Intake: Make Flow Intel, Flow Control and the Flow Harness work together

- **Slug**: intel-ctrl-harness
- **Created**: 2027-01-01
- **Source**: pasted text (owner message in OpenCode session)
- **Type**: improvement

## Idea (as captured)

> Flow Intel, Flow Ctrl and the software harness in Flow need to work together it seems - assess

Preceded in the same session by the owner asking whether Flow Intel and Flow Control should become part of the development process, starting all development from APPSERV.

## Restated

Wire Flow Intel (the local read-only knowledge index and its MCP server) and Flow Control (`flowctl`, the multi-machine lane queue and supervisor) into the Flow repository's Flow Harness so that assessment briefs, lane execution, gates and finish records use the same retrieval, freshness and queue rules instead of relying on unwritten conventions in private repos.

## Origin & Context

- **Raised by**: Kamran (Flow owner)
- **Trigger**: Session discussion on 2027-01-01 of how Flow Intel and Flow Control relate to Flow's SDLC; Flow Intel facts are already mandated in spirit by `AGENTS.md § STOP` ("fact-check the ask"), but neither Flow Intel nor Flow Control is referenced by the harness, `AGENTS.md`, or the lane briefs Flow Control launches.

## First-Glance Unknowns

- [NEEDS CLARIFICATION: Should Flow Intel be advisory in briefs/gates or a hard blocking gate (the nightly golden gate is currently red — `capabilities-tools 0.75 < 1.0`)?]
- [NEEDS CLARIFICATION: Does Flow Control stay an external private tool, or should a thin Flow-side contract/doc make it first-class without moving its code into the Flow repo?]
- [NEEDS CLARIFICATION: Which parts belong in Flow's tracked harness (rules, lints, scripts) versus the private `flow-ops-private` / `/srv/flowctl` operational repos?]
- [NEEDS CLARIFICATION: Should Flow's own `wave:next`/lifecycle queue remain alongside Flow Control's queue, or does Flow Control supersede it for owner-directed work?]
