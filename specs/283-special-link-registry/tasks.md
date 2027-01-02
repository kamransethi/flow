# Tasks: special-link-registry

**Input**: [spec.md](spec.md), [plan.md](plan.md)

## Phase 1: Implementation

- [ ] T001 Add `src/shared/linkedContentFormats.json` and extend registry validation/projection/generator to emit `src/shared/linkedContentRegistry.generated.ts` with diagram rows referenced by `diagramFormatId` and non-diagram rows (FR-001, AC-001) <!-- lint-docs-ignore -->
- [ ] T002 Generate non-diagram `package.json` custom editors (deterministic order), activation events, editor associations and `package.nls.json` display-name keys from the registry in the single writer pass, preserving unrelated/diagram contributions (FR-002, AC-002)
- [ ] T003 Replace hand-maintained non-diagram editor view types in `graphFileTypes.ts` with the generated linked-content projection and verify link routing behavior (FR-003, AC-003)
- [ ] T004 Consolidate renderer registration, add id/extension-set parity checks, fix `LinkedContentTableNode` table fence and correct `ContentRenderer` metadata/comment (FR-004, AC-004)
- [ ] T005 Correct `SYNTAX_FEATURES` standalone image-link guidance/samples, regenerate skills, and update scoped syntax/skill assertions (FR-005, AC-005)
- [ ] T006 Record the linked-content registry in ADR 0043 amending ADR 0021 (update `amendedBy`, regenerate catalog) and update AGENTS/ABSTRACTIONS/WORKFLOW guidance (FR-006, AC-006)
- [ ] T007 Run focused Jest/architecture/harness checks, `npm run lint:diagram-registry`, `npm run lint:all`, `npm run check:review-model`, dispatch `flow-reviewer` to write `review.md`, and run `npm run gate` (FR-007, AC-007, AC-001, AC-002, AC-003, AC-004, AC-005, AC-006)

## Phase 2: Verification & Finish

- [ ] T008 Update spec status, check task/checklist items, write handoff and feedback fragments, and run `npm run feature:finish` (FR-007, AC-007)

## Planning

- [ ] T000 Dispatch `flow-spec-reviewer` on `spec.md`/`plan.md`/`tasks.md`/`checklist.md` before implementation and record `spec-review.md` (FR-007, AC-007)
