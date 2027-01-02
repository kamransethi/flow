# Review: release-readiness-split

- **Base**: 395ddb79933bc0b074f0327c9f959dc5bb4cb7b0 (merge-base with `develop`)
- **Head**: 2a1b747a
- **Reviewer**: flow-reviewer
- **Model**: openrouter/~z-ai/glm-flash-latest
- **Verdict**: pass

## Scope

`git diff develop...HEAD` at 3c1d0ae1: `scripts/release.mjs`, `scripts/lib/releasePlan.js`, `package.json` (`release:ready`), `.agents/skills/flow-release/SKILL.md`, `harness/docs/WORKFLOW.md`, `harness/githooks/pre-push`, tests (`releasePlan.test.ts`, `releaseDryRun.test.ts`, `releaseScript.test.ts`) and the spec artifacts under `specs/283-release-readiness-split/`. Files inspected: the full diff plus `scripts/release.mjs` and `harness/githooks/pre-push` in full, with grep sweeps for `gateOnly` / `runGate` / `--gate-only` across `*.ts/js/mjs/md`.

## Findings

| Severity | Location | Finding | Resolution / disposition |
| --- | --- | --- | --- |
| medium — resolved | `harness/tests/releaseDryRun.test.ts:137` | FR-002's positive path was untested: no test proved a stamp covering HEAD lets the fast release proceed ("✓ Release readiness stamped … skipping the full test gate") before failing on the first network/credential check. Only the refusal path was covered. | **Resolved in 2a1b747a**: `harness/tests/releaseDryRun.test.ts:146-156` writes `.git/flow-release-gate` = HEAD SHA in the temp repo and asserts the stamped message appears (and the refusal is absent), proving the fast release passes the stamp check before preflight failure; the refusal test (`:143`) now also asserts the stamped message is absent. |
| low | `scripts/release.mjs:200-221` | A stamp whose commit covers HEAD still makes `release:ready` re-run `build:release` before the "already stamped" skip; and a stamp written under an older `gate:release` definition keeps covering HEAD when only notes files changed. Both are the stamp mechanism's pre-existing semantics, shared with the pre-push hook; the second is fail-open only when the gate definition changes between releases. | Accept as pre-existing stamp semantics; follow-up if `gate:release` composition ever changes. |
| low | `scripts/release.mjs:278` | `--ready` with an empty `[Unreleased]` fails with the "nothing to release" message, which reads oddly in the readiness phase. The skill sequence (`.agents/skills/flow-release/SKILL.md` §1 steps 1–2) drafts notes before step 5's `release:ready`, so ordering is enforced, not broken. | Owner may accept; no change required. |
| info | `scripts/release.mjs:177` | Non-ASCII paths are quoted by `git diff --name-only` (`core.quotepath`), so they never match the notes set and a stamped HEAD is refused. Fail-closed; no action. | None. |

No stale tests or fixtures assert the old behaviour: the grep sweep finds only the kept `--gate-only` alias (`scripts/lib/releasePlan.js:18`), its test (`harness/tests/releasePlan.test.ts:73`) and the rewritten architecture assertion (`src/__tests__/architecture/releaseScript.test.ts:65`); no doc still presents `--gate-only` as the primary path, and the `flow-release` skill / `harness/docs/WORKFLOW.md` / the pre-push comment all match the implemented two-phase flow and the new `release:ready` script in `package.json`.

Correctness, data loss, security: clean. The stamp is written only after `gate:release` passes (`release.mjs:220`); the fast path refuses an unstamped, unknown-commit or uncovered HEAD before fetch, token resolution and docs build (`release.mjs:236`), matching FR-002 and the AC-002 ordering assertions in `releaseScript.test.ts`; rollback paths and secret redaction are untouched; pre-push hook logic is unchanged (comment only).

## Tests run

None — shell permission was denied for every `npx jest` invocation in this session (`Permission denied: shell`, repeated). Static inspection only. Residual risk: the three Jest files are not confirmed by this reviewer; the implementer's gate run (task T005) must show `releasePlan.test.ts`, `releaseDryRun.test.ts` and `releaseScript.test.ts` green.

## Residual risk

Low. Every refusal branch fails closed, the stamp is shared with an unchanged pre-push hook, no callers outside the diff use the removed `gateOnly` flag, and the previously missing positive-path stamp test landed in 2a1b747a (`releaseDryRun.test.ts:146-156`, verified by read); the open risk is the unexecuted test files recorded under Tests run.
