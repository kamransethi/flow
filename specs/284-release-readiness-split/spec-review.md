# Spec review: 284-release-readiness-split

- **Spec**: specs/284-release-readiness-split
- **Verdict**: pass
- **Reviewer**: flow-spec-reviewer
- **Model**: openrouter/~z-ai/glm-flash-latest

## Findings

- **[low] spec.md:61 (AC-001)** — The architecture test asserts file-level presence/ordering (`toContain("npm run build:release")`, `stamp > gate` index order), not strict containment inside `runReadiness` (src/__tests__/architecture/releaseScript.test.ts:64-75). Wording slightly overstates the check; behaviour is still pinned by order-of-appearance. Acceptable.
- **[low] spec.md:47 (user scenario 3)** — No AC verifies that the *fast* release still runs the cheap preflight before the cut/tag/publish. The old architecture test ("cheap checks before the long gate") was replaced, and the dry-run suite has no assertion for it. The code keeps preflight before the cut (scripts/release.mjs), but a future reorder would not be caught.
- **[info] release.mjs runReadiness()** — When the stamp already covers HEAD, readiness runs `build:release`, then skips `gate:release` and returns without re-stamping. Consistent with stamp semantics, but FR-001 ("writes the stamp only after the gate passes") doesn't spell out this short-circuit; harmless.
- **[info] checklist.md:7-8** — Item 7 (spec review) unchecked while T005 already claims the reviewer was dispatched; item 7's wording ("before implementation") no longer matches reality since this review ran post-implementation. Item 8 (gate green) correctly stays unchecked until verified.
- **[info] Residual risk** — This reviewer could not execute the three Jest files (shell permission denied); the "Proof" command at spec.md:73 is unverified here. T005 claims it was run.

## Coverage check

- FR-001/002/003 each map to AC-001/002/003; each AC maps to T001–T004; plan names the Jest layer and all touched files; assumptions, exclusions and out-of-scope are explicit.
- Design matches the diff: `--ready`/`--gate-only` alias in scripts/lib/releasePlan.js:15, `uncoveredReadinessFiles` with `CHANGELOG.md`/`package.json`/`package-lock.json`, `release:ready` in package.json:3013, stamp check before fetch/tokens/docs in scripts/release.mjs, two-phase docs in the skill/WORKFLOW.md/pre-push.
- No product runtime, message-type or persistence changes; no UI, so no surface/mockup obligations.
