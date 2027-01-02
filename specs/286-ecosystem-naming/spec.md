# Feature Specification: ecosystem-naming

**Spec**: `286-ecosystem-naming`
**Mockup**: `(manual)`
**Created**: 2027-01-02
**Status**: Implemented (2027-01-02)
**Workflow**: spec-kit
**Surfaces**: none (internal, naming and documentation only; no product UI)
**Default state**: Unchanged — Flow Harness, Flow Intel and Flow Control run as before; this only renames their display names in docs, strings and tests.
**Visual evidence**: none (no UI, harness/docs-only change)
**Distinct from**: `specs/285-intel-ctrl-harness` by correcting display names and documenting how the three repositories interact, instead of adding the query-first protocol, lane brief helper and freshness line.

## Sections

- Understanding
- Approaches considered
- Problem
- User scenarios
- Requirements
- Clarifications
- Acceptance criteria
- Out of scope
- Testing
- Files

## Understanding

- **Goal**: call the ecosystem by its canonical display names everywhere — **Flow Control** (never FlowCtrl), **Flow Intel** (never FlowIntel) and **Flow Harness** — and explain how Flow, Flow Intel and flow-ops-private interact, while keeping technical identifiers lowercase.
- **Scope**: Flow-repo tracked text, harness strings/tests and active guidance (`AGENTS.md`, `harness/HARNESS.md`, `harness/README.md`, `harness/docs/WORKFLOW.md`, `harness/lib/laneBrief.js`, `harness/bin/lane-brief.js`, specs/assessments/handoffs, ADR titles and generated ADR index/catalog); companion sync already completed in `kamransethi/flowintel` (`b47461a`) and `kamransethi/flow-ops-private` (`76f6ad9`) — main now holds Flow Control plus Flow Intel deployment, live `/srv/flowctl` matches repo `main`, and the flow-ops-private host verifier reports the host matches the kit.
- **Assumptions / exclusions**: display names change; technical identifiers stay unchanged (`flowintel` package/config/MCP/env vars, `flowctl` CLI/service, `harness/` directory, script names). Historical specs, assessments and handoffs get display-name text only for consistency; behavior, gates and advisory freshness are unchanged.
- **Confirmed paraphrase**: Kamran, 2027-01-02: "I need Flow Ctrl to be called 'Flow Control' and Flow Intel to be called 'Flow Intel' no FlowIntel. The harness should be called 'Flow Harness' so that naming is done consistently." He also asked to finish the three-repo sync and explain how they interact; the Flow-repo half is this spec and the ops/engine half is recorded in the companion repositories.

## Approaches considered

- **Option 1**: docs-only rename. Rejected: `lane:brief`, `session:start` and tests would still print `FlowIntel`/`FlowCtrl`.
- **Option 2**: rename technical identifiers too (repo names, packages, CLI, directories). Rejected: breaks scripts, services, MCP keys, env vars and published package names for no user-facing gain; display names were requested.
- **Chosen**: replace display names in tracked Flow text/code/tests and active guidance, update section anchors/tests, keep technical identifiers lowercase, and document the naming convention and repository interaction in flow-ops-private's README (companion repo).

## Problem

Flow's docs and harness mixed `FlowIntel`, `FlowCtrl`, "agent harness" and "Flow harness", so the same three systems had multiple names. The three repositories also drifted: the ops checkout sat on an unrelated branch, the live flowctl copy ran newer unmerged code, and the Flow Intel engine had an unpushed commit — making it unclear which copy owned which part.

## User scenarios

- As the owner, I read Flow's guidance and see one set of names: Flow Control, Flow Intel and Flow Harness.
- As a Flow Control lane agent, the brief and session line use Flow Intel / Flow Control, so the naming matches the docs.
- As the owner, I can find one page that says which repo owns Flow Control, Flow Intel and Flow Harness and how they connect.

## Requirements

- **FR-001**: Flow-repo tracked text, code strings and tests use the display names **Flow Control**, **Flow Intel** and **Flow Harness**. Outside this spec's own rename record, tracked Flow text contains no `FlowIntel` or `FlowCtrl` display name. Technical identifiers stay lowercase (`flowintel`, `flowctl`, `harness/`, `FLOWINTEL_*`, service names).
- **FR-002**: `npm run lane:brief` and `session:start` emit the renamed labels (`Flow Intel`, `Flow Control`, `FLOW INTEL WARNING`), and focused Jest tests assert the new strings.
- **FR-003**: Active guidance (`AGENTS.md`, `harness/HARNESS.md`, `harness/README.md`, `harness/docs/WORKFLOW.md`) names Flow Harness and says how Flow Harness, Flow Intel and Flow Control interact; section anchors resolve after the rename.

## Clarifications

- None.

## Acceptance criteria

- **AC-001** (FR-001): `git grep -n -e FlowIntel -e FlowCtrl -- . ':!specs/286-ecosystem-naming'` returns nothing in the Flow repo; `factorySkills.test.ts` asserts the Flow Intel / Flow Control headings and `npm run lane:brief` route.
- **AC-002** (FR-002): `npm test -- harness/tests/laneBrief.test.ts harness/tests/sessionStart.test.ts harness/tests/factorySkills.test.ts` passes with the renamed strings and anchors.
- **AC-003** (FR-003): `npm run lint:docs`, `npm run lint:specs`, `npm run lint:adr-catalog` and the full gate pass; Flow Harness docs describe the three-system interaction and the use of "Flow Harness".

## Out of scope

- Renaming repositories, packages, CLI binaries, directories, env vars or systemd units.
- Changing protocol, freshness, gate, queue or review behaviour.
- Modifying flowintel or flow-ops-private further (their sync/naming landed separately: `b47461a`, `76f6ad9`).

## Testing

- Layer: harness Jest (`harness/tests/laneBrief.test.ts`, `sessionStart.test.ts`, `factorySkills.test.ts`) plus documentation lints and the gate.
- Proof: focused Jest command for AC-001/AC-002; `npm run lint:docs`, `npm run lint:specs`, `npm run lint:adr-catalog`, `npm run test:harness`; `npm run gate` for AC-003.
- `npm run gate`.

## Files

| File | Role |
| --- | --- |
| `harness/lib/laneBrief.js`, `harness/bin/lane-brief.js` | Display strings and comments |
| `harness/bin/session-start.js` | Uses renamed session line helper |
| `harness/tests/laneBrief.test.ts`, `sessionStart.test.ts`, `factorySkills.test.ts` | Updated assertions and anchors |
| `AGENTS.md`, `harness/HARNESS.md`, `harness/README.md`, `harness/docs/WORKFLOW.md` | Flow Harness naming and three-system interaction |
| `ROADMAP.md`, `docs/adr/`, `.agents/skills/`, `harness/evals/README.md`, `.specify/`, `specs/`, `harness/state/handoffs/` | Display-name consistency |
| `docs/adr/README.md`, `docs/adr/adr-catalog.tsv` | Generated ADR index/catalog after title rename |
