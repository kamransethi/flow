# Implementation Plan: release-readiness-split

**Spec**: [spec.md](spec.md)
**Created**: 2027-01-02

## Approach

- Reuse the existing `flow-release-gate` stamp and `run-release-gate.js`: add `runReadiness()` that verifies `build:release`, runs `gate:release` and writes the stamp; replace the inline gate fallback in the fast release with `requireReadinessStamp()` that fails fast after the clean-tree check.
- Move note-file coverage into `scripts/lib/releasePlan.js` (`uncoveredReadinessFiles`) so the stamp rule is pure and unit-tested.
- Document the two phases in the `flow-release` skill and `WORKFLOW.md`; update the pre-push comment.

## Architecture and contracts

- No product runtime, message types or persistence changes.
- `parseReleaseArgs` returns `{ dryRun, ready, productIds }`; `--gate-only` stays an alias for `--ready`.
- Readiness and fast release share one stamp file (`flow-release-gate`) and one gate command (`npm run gate:release`).

## Files and layers

- Scripts: `scripts/release.mjs`, `scripts/lib/releasePlan.js`, `package.json`.
- Guidance: `.agents/skills/flow-release/SKILL.md`, `harness/docs/WORKFLOW.md`, `harness/githooks/pre-push`.
- Tests (Jest): `harness/tests/releasePlan.test.ts`, `harness/tests/releaseDryRun.test.ts`, `src/__tests__/architecture/releaseScript.test.ts`.

## Risks and out of scope

- The fast release still re-runs cheap preflight (tokens, listing identity, docs build, push access) because those fail in seconds and prevent burning a version number; only the full test gate is skipped.
- A stale stamp is refused whenever any non-notes file differs since the stamped commit. Queueing `gate:release`/`release` remains out of scope.
