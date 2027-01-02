- **Spec**: specs/286-ecosystem-naming
- **Verdict**: needs-changes
- **Reviewer**: flow-spec-reviewer
- **Model**: openrouter/~z-ai/glm-flash-latest

## Findings

- **HIGH** — spec.md:61 (AC-001): the literal check `git grep -n "FlowIntel\|FlowCtrl" -- .` can never return empty. This spec's own text quotes the forbidden names (spec.md:28,31,35,41,51; tasks.md:9; plan.md:8) and historical specs contain them (specs/269, 270, 271, 273, 280, 282, 285 incl. review/spec-review). Scope the check (pathspec exclusions, e.g. `':!specs/286-ecosystem-naming/*'`, or a documented allowlist) and/or reword FR-001 to "active guidance, code strings and tests" with historical records exempted. As written AC-001 is unsatisfiable.
- **MEDIUM** — spec.md:30/51 vs plan.md:25: "Historical records get display-name text only" is ambiguous — edit every historical spec/handoff, or only display-name mentions? Mass-editing closed specs (spec 285's SHA-anchored evidence) churns the record; `specs/280-pending-merge-train` already uses `<!-- lint-docs-ignore -->` for exactly this. Pick one: edit historical text (then enumerate it) or exempt it and narrow FR-001.
- **LOW** — spec.md:52 (FR-002): `session-start.js` holds no label strings — labels come only from `harness/lib/laneBrief.js` (`formatSessionLine`, `flowintelStatus` passthrough at session-start.js:168-192). Say the single source explicitly so implementers don't duplicate strings; AC-002 remains testable as written.
- **LOW** — Whole-change coupling: AGENTS.md is already renamed in the worktree, but `harness/docs/WORKFLOW.md` headings/anchors (`#flowintel-and-flowctrl-lane-contract`, WORKFLOW.md:17,418) and the tests asserting them (laneBrief.test.ts:186-198, factorySkills.test.ts:387-398, sessionStart.test.ts:118-140,383) still carry old strings; they must land in one commit or `lint:docs` (§ pointer resolution) and the focused Jest tests fail mid-rename. T001+T002 ordering should state this.
- **LOW** — ADR titles (docs/adr/0019 "Agent harness…", 0027 "…Flow harness"): rename touches front-matter titles only; filenames stay, so `generate:adr-catalog` regeneration must follow immediately or `lint:adr-catalog` fails. Covered by T002; no change needed, just sequencing.

## Residual risk

- `FLOWINTEL WARNING` → `FLOW INTEL WARNING` changes output any lane consumer may parse; companion repos are synced per the owner (flowintel b47461a, flow-ops-private 76f6ad9), but no Flow-repo contract test pins the exact stale-line format beyond harness Jest — a `/srv/flowctl` consumer regex would break silently.
- If historical specs are left unedited, FR-001's "no tracked Flow text" claim is false as stated even after implementation; tie it to the AC-001 scoping fix.


## Resolutions

- **HIGH (AC-001 grep)** — fixed: AC-001 excludes this spec's own rename record (`':!specs/286-ecosystem-naming'`), and FR-001 scopes the no-old-name rule outside that record. Historical specs/assessments were renamed in this change.
- **MEDIUM (historical ambiguity)** — fixed: Understanding states that historical records get display-name text only; technical identifiers remain unchanged.
- **LOW (label home / anchor coupling / ADR catalog)** — addressed: `laneBrief.js` is the single label home, anchors and tests were updated together, and `npm run generate:adr-catalog` was run after ADR title renames.
