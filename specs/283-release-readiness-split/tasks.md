# Tasks: release-readiness-split

**Input**: [spec.md](spec.md), [plan.md](plan.md)

## Phase 1: Implementation

- [x] T001 Add `--ready` parsing (alias `--gate-only`) and `uncoveredReadinessFiles` to `scripts/lib/releasePlan.js`; add `release:ready` to `package.json` (FR-001, FR-002)
- [x] T002 Split `scripts/release.mjs`: readiness runs preflight + `build:release` + `gate:release` and stamps; fast release requires the stamp and skips the full gate (FR-001, FR-002)
- [x] T003 Update the `flow-release` skill, `WORKFLOW.md` and pre-push comment for the two phases (FR-003)
- [x] T004 Update/add tests in `releasePlan.test.ts`, `releaseDryRun.test.ts` and `releaseScript.test.ts` (FR-001, FR-002, FR-003, AC-001, AC-002, AC-003)

## Phase 2: Verification

- [ ] T005 Run focused tests and `npm run gate`; dispatch `flow-spec-reviewer` and `flow-reviewer`; finish the feature and run both release phases (FR-001, FR-002, FR-003, AC-001, AC-002, AC-003)
