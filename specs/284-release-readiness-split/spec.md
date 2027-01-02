# Feature Specification: release-readiness-split

**Spec**: `284-release-readiness-split`
**Mockup**: `(manual)`
**Created**: 2027-01-02
**Status**: Implemented (2027-01-02)
**Workflow**: spec-kit
**Surfaces**: none (internal, release scripts, `flow-release` skill and workflow docs; no product UI)
**Default state**: On by default — no feature flag. `npm run release` requires a readiness stamp; `npm run release:ready` writes it.
**Visual evidence**: none (no UI, release tooling only)
**Distinct from**: spec 223/ADR 0038 by splitting the release script itself into a slow readiness phase that runs the full gate and a fast release phase that requires the readiness stamp instead of running the gate inline; it does not add queueing to `gate:release`.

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

- **Goal**: make releases fast and predictable by moving the slow full-suite gate and content fixes into an explicit release-readiness phase, while the fast release phase cuts from `develop` and publishes immediately once readiness is stamped.
- **Scope**: `scripts/release.mjs`, `scripts/lib/releasePlan.js`, `package.json` (`release:ready`), the `flow-release` skill, `harness/docs/WORKFLOW.md` release/pre-push descriptions, the pre-push comment, and matching Jest architecture/harness tests.
- **Assumptions / exclusions**: the readiness stamp stays the existing `.git/flow-release-gate` mechanism and still covers notes/version-only diffs (`CHANGELOG.md`, `package.json`, `package-lock.json`); cheap preflight (tokens, listing identity, push access, docs build, packaging assets) still runs in the fast release so irreversible publishes fail on seconds-cheap checks; readiness additionally verifies `npm run build:release` (bundles, budgets, round-trip) before the long gate.
- **Confirmed paraphrase**: the owner approved splitting release into (1) release readiness assessment and fixes and (2) a fast release that immediately cuts from `develop` and publishes to both marketplaces, and asked to run both phases.

## Approaches considered

- **Option 1**: keep one script and add a `--skip-gate` flag. Rejected: an explicit skip flag lets a release run without any readiness proof.
- **Option 2**: require a separate readiness report file committed on `develop`. Rejected: extra state to drift; the existing `flow-release-gate` stamp already binds readiness to a commit and tolerates only release notes/version changes.
- **Option 3 (chosen)**: `npm run release:ready` (`release.mjs --ready`) runs the cheap preflight, `npm run build:release` and the full `gate:release`, then writes the stamp; `npm run release` refuses to start without a stamp covering HEAD (only notes/version files may differ) and otherwise skips the full gate while keeping the cheap preflight, cut, build, tag and publish. `--gate-only` remains accepted as an alias.

## Problem

`npm run release` runs full Jest, full Playwright and full E2E inline before cutting the version, and real releases have repeatedly failed after that long gate on stale bundle budgets, flaky tests or content checks, forcing fixes and another full run. Release-day edits also mixed content changes (changelog prose, docs, budgets) with the irreversible cut.

## User scenarios

- As the maintainer, I want to fix changelog/docs/budgets/test flakes during a readiness phase with normal committed fixes, then release quickly from the stamped commit.
- As a release operator, I want the fast release to refuse an unstamped or changed HEAD instead of silently shipping untested code.
- As a registry publisher, I want cheap irreversible-failure checks (tokens, listing identity, push access, docs build) to still run before tagging/publishing.

## Requirements

- **FR-001**: `npm run release:ready` (and `release -- --ready`, with `--gate-only` accepted as an alias) runs the existing cheap preflight, verifies `npm run build:release`, runs `npm run gate:release`, and writes the readiness stamp for HEAD only after the gate passes.
- **FR-002**: `npm run release` refuses to proceed when HEAD is not covered by the readiness stamp (no stamp, unknown stamp commit, or changed files outside `CHANGELOG.md`, `package.json`, `package-lock.json`), failing before fetch/token resolution/docs build with a message naming `npm run release:ready`; when covered it skips the full test gate and continues through preflight, cut, build, tag, push and publish.
- **FR-003**: The `flow-release` skill and `harness/docs/WORKFLOW.md` document the two phases (readiness fixes and stamp, then fast release), and the pre-push hook comment references `npm run release:ready`; the stamp check and note-file coverage are covered by Jest tests.

## Clarifications

- None.

## Acceptance criteria

- **AC-001** (FR-001): `src/__tests__/architecture/releaseScript.test.ts` asserts `runReadiness` contains `npm run gate:release`, writes the stamp only after the gate, and runs the release build; `harness/tests/releasePlan.test.ts` parses `--ready` and `--gate-only` as ready.
- **AC-002** (FR-002): `harness/tests/releaseDryRun.test.ts` asserts a fast release without a stamp fails before preflight with `npm run release:ready`; `src/__tests__/architecture/releaseScript.test.ts` asserts the stamp check runs before fetch/tokens/docs; `harness/tests/releasePlan.test.ts` proves only notes/version files are covered.
- **AC-003** (FR-003): `harness/tests/factorySkills.test.ts` still passes; `src/__tests__/architecture/releaseScript.test.ts` asserts the pre-push hook and release script share the stamp and `npm run gate:release`.

## Out of scope

- Changing `gate:release`'s test levels, adding queueing to `gate:release`/`release`, or changing the ready/cut/publish command order or release version scheme.
- Changing release content, docs, changelog or product behaviour in this spec.

## Testing

- Layer: Jest (harness + architecture) per `harness/docs/TESTING.md § Which layer verifies your change?`.
- Proof: `npm test -- harness/tests/releasePlan.test.ts harness/tests/releaseDryRun.test.ts src/__tests__/architecture/releaseScript.test.ts` (AC-001, AC-002, AC-003) and `npm run gate`.
- `npm run gate`.

## Files

| File | Role |
| --- | --- |
| `scripts/release.mjs` | Split readiness (`--ready`) from fast release; require stamp |
| `scripts/lib/releasePlan.js` | Parse `--ready`/`--gate-only`; note-file coverage helper |
| `package.json` | Add `release:ready` script |
| `.agents/skills/flow-release/SKILL.md` | Two-phase release skill |
| `harness/docs/WORKFLOW.md`, `harness/githooks/pre-push` | Document/share the readiness stamp |
| `harness/tests/releasePlan.test.ts`, `harness/tests/releaseDryRun.test.ts`, `src/__tests__/architecture/releaseScript.test.ts` | Tests |
