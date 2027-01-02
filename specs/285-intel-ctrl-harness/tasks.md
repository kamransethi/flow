# Tasks: intel-ctrl-harness

**Input**: [spec.md](spec.md), [plan.md](plan.md)

## Phase 1: Helper and lifecycle signal

- [x] T001 Add `harness/lib/laneBrief.js` and `harness/bin/lane-brief.js` with protocol/lane-contract preamble, freshness classification (`fresh`/`stale`/`unknown`), injectable `/health` fetch with timeout, and `--out`; add `lane:brief` to `package.json` (FR-002, AC-002)
- [x] T002 Wire the shared freshness helper into `harness/bin/session-start.js` and `harness/lib/sessionState.js` as one optional advisory line (FR-003, AC-003)

## Phase 2: Rule and lane contract docs

- [x] T003 Update `AGENTS.md`, `harness/HARNESS.md`, `harness/docs/WORKFLOW.md` (new `Flow Intel and Flow Control lane contract` section + index link) and `harness/README.md` with the query-first rule, freshness rule, `lane:brief` route and Flow Control lane contract (FR-001, FR-004, AC-001, AC-004)

## Phase 3: Tests and verification

- [x] T004 Add `harness/tests/laneBrief.test.ts`; extend `sessionStart.test.ts` and `factorySkills.test.ts` for fresh/stale/unknown/unreachable and docs assertions (FR-005, AC-001, AC-002, AC-003, AC-004)
- [x] T005 Run `npm run test:harness`, `npm run lint:docs`, `npm run lint:specs`, `npm run check:review-model`; dispatch `flow-reviewer` and record `specs/285-intel-ctrl-harness/review.md` <!-- lint-docs-ignore -->; run `npm run gate` and `npm run feature:finish` (FR-005, AC-005)
