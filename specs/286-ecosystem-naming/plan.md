# Implementation Plan: ecosystem-naming

**Spec**: [spec.md](spec.md)
**Created**: 2027-01-02

## Approach

- Replace display names in tracked Flow text: `FlowIntel` -> `Flow Intel`, `FlowCtrl` -> `Flow Control`; update lowercase anchors, `FLOWINTEL WARNING` -> `FLOW INTEL WARNING`, and `Flow harness`/`Agent harness` wording to `Flow Harness` in active guidance and ADR titles.
- Update the harness strings in `harness/lib/laneBrief.js` and tests; use `npm run generate:adr-catalog` after ADR title edits.
- Add a short three-system interaction sentence to `harness/HARNESS.md § Flow Intel and Flow Control`; the full repository/naming table lives in flow-ops-private `README.md` (companion repo commit `76f6ad9`).
- Technical identifiers (`flowintel`, `flowctl`, `harness/`, `FLOWINTEL_*`, service names) stay unchanged.

## Architecture and contracts

- No runtime, message, persistence or product behavior change. Only display strings, docs, tests and generated ADR catalog text.

## Files and layers

- `harness/lib/laneBrief.js`, `harness/bin/lane-brief.js`, `harness/bin/session-start.js` (comments), `harness/tests/laneBrief.test.ts`, `harness/tests/sessionStart.test.ts`, `harness/tests/factorySkills.test.ts` — harness Jest covers strings and anchors.
- `AGENTS.md`, `harness/HARNESS.md`, `harness/README.md`, `harness/docs/WORKFLOW.md`, `CONTRIBUTING.md`, `.agents/skills/*`, `harness/evals/README.md`, `.specify/memory/constitution.md`, `docs/adr/README.md`, `docs/adr/adr-catalog.tsv` — docs lints.
- `ROADMAP.md`, `docs/adr/*`, `.specify/assessments/*`, `specs/*`, `harness/state/handoffs/*` — display-name consistency.

## Risks and out of scope

- Historical specs/handoffs get display-name text only; commit hashes and technical ids unchanged.
- Out of scope: technical identifier/repo renames, behavior changes, further ops/engine edits.
