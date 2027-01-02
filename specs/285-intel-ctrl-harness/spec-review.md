# Spec review: intel-ctrl-harness

- **Spec**: specs/285-intel-ctrl-harness
- **Verdict**: pass
- **Reviewer**: flow-spec-reviewer
- **Model**: openrouter/~z-ai/glm-flash-latest

## Findings

- **[low] plan.md:17, spec.md:30** — The compiled default `http://100.66.153.127:8766/health` bakes a private tailnet IP into `harness/lib/laneBrief.js` in a public repo. Docs precedent exists (spec 280), but consider an env-only default (no URL → `unknown`) unless the owner confirms. Advisory; owner may keep it.
- **[low] spec.md:68 vs 67** — AC-002 never tests `--out` (T001 implements it). Add one CLI assertion or drop `--out`.
- **[info] plan.md:19** — `session-start.js` is fully synchronous today (spawnSync; sync top-level write at `harness/bin/session-start.js:199-206`); "becomes async" is a real entry-point restructure. Keep the "never fails the session" contract (line 9) — AC-003 already asserts state still prints when unreachable, so this is covered.
- **[info] spec.md:68** — WORKFLOW/README text assertions live in `laneBrief.test.ts` while AGENTS/HARNESS doc assertions live in `factorySkills.test.ts` (which already reads both at lines 18 and 190). Works; slightly split homes.
- **[info] spec.md:42** — `/srv/...` ops paths are outside `lint:docs` ROOTED scope (`harness/checks/lint-docs.js:38`), so they are prose evidence only and won't be path-checked. Fine.

## Traceability

- FR-001→AC-001 (factorySkills ext.), FR-002→AC-002, FR-003→AC-003, FR-004→AC-004, FR-005→AC-005; tasks T001–T005 cover all FRs/ACs; checklist maps. Test layer named (harness Jest + gate). Out-of-scope matches the fixed owner decisions (Flow-repo-only, advisory-only, registry deferred, no `/srv` edits).
- Design fits the code: `flowintelStatus` mirrors the existing `reviewerModelStatus` pattern (`harness/lib/sessionState.js`, lines 109 and 120); WORKFLOW.md has the "Sections:" index to extend (`harness/docs/WORKFLOW.md`, lines 7-22); README `bin/` map pattern exists (`harness/README.md`, line 26); `test:harness`/`lint:docs`/`lint:specs`/`check:review-model`/`gate` scripts all exist in `package.json`; `lane:brief` is new (added in T001) and lint:docs accepts it once present; `lint-docs-ignore` escape at spec.md line 87 matches the checker (`harness/checks/lint-docs.js`, line 128); assessment files exist.

## Residual risk

- Freshness depends on a tailnet-only service; offline machines always see `unknown` (bounded 1 s) — acceptable as declared.
- If the Flow Intel `/health` JSON shape changes (`indexed_develop_sha`), the line degrades to `unknown`; no contract test against the real service is possible in-repo.
