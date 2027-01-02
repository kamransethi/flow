# Tasks: ecosystem-naming

**Input**: [spec.md](spec.md), [plan.md](plan.md)

## Phase 1: Implementation

- [x] T001 Rename display strings in `harness/lib/laneBrief.js`, `harness/bin/lane-brief.js`, anchors and harness tests (`laneBrief.test.ts`, `sessionStart.test.ts`, `factorySkills.test.ts`) (FR-001, FR-002)
- [x] T002 Rename display names and Flow Harness wording across tracked Flow docs, specs, assessments, handoffs, ADR titles, and regenerate the ADR catalog; add the three-system interaction sentence to `harness/HARNESS.md` (FR-001, FR-003)
- [x] T003 Run focused harness tests, doc/spec/ADR lints and confirm no `FlowIntel`/`FlowCtrl` remains (FR-001, FR-002, FR-003, AC-001, AC-002, AC-003)

## Phase 2: Verification

- [x] T004 Record spec-review and implementation review artifacts, run `npm run gate`, commit and finish (FR-003, AC-003)
