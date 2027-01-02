- **Base**: 54282f5dfd0ad4b6f73986a47f77de8f2d0574d3
- **Head**: 27a10e8fc3e511071c2044828202a055a3e38410
- **Reviewer**: flow-reviewer
- **Model**: openrouter/~z-ai/glm-flash-latest
- **Verdict**: pass

## Scope

67-file diff reviewed (`git diff 54282f5..27a10e8`): display-name renames in harness strings/tests (`harness/lib/laneBrief.js`, `harness/bin/lane-brief.js`, 3 harness Jest files), guidance (`AGENTS.md`, `harness/HARNESS.md`, `harness/README.md`, `harness/docs/WORKFLOW.md`, skills, constitution), ADR 0019/0027 titles + regenerated `docs/adr/README.md`/`adr-catalog.tsv`, and display-only text in historical specs/assessments/handoffs. Spec artifacts + `spec-review.md` (with recorded resolutions) inspected.

## Findings

- **Low** — `specs/221-graph-2d-return/flow-repo-samples/foam-reference.html:59`: embedded snapshot still carries the old ADR 0019 title "Agent harness, feature lifecycle, waves and acceptance". Frozen prototype fixture, lint-clean; no action needed, optionally note in the rename record. Owner disposition: leave as-is (sample data).
- **Informational (residual risk)** — `harness/lib/laneBrief.js:108` changed the stale prefix `FLOWINTEL WARNING` → `FLOW INTEL WARNING`; any external lane consumer regexing the old prefix breaks silently. Already documented in spec-review.md:16; companion repos synced (flowintel b47461a, flow-ops-private 76f6ad9). Accepted.
- Verified clean: no `FlowIntel`/`FlowCtrl` remains outside specs/286 (independently re-grepped); anchors `#flow-intel-and-flow-control(-lane-contract)` and `#checking-flow-harness-health` match renamed headings with no stale inbound references; technical identifiers intact (`flowintel` MCP key, `FLOWINTEL_HEALTH_URL`, `flowintelStatus`, `/srv/flowctl`, SHAs); generated ADR index/catalog in sync with front-matter titles; constitution heading rename has no stale referents; no test/fixture asserts the old strings (all three affected Jest files updated in-diff); historical spec 285 edits are display-only.

## Tests run

Parent evidence accepted (shell was intermittently unavailable in this session): focused Jest 42 passed; `test:harness` 50 suites / 572 tests; `lint:docs` (654 files), `lint:specs`, `lint:adr-catalog` OK; `git grep -n -e FlowIntel -e FlowCtrl -- . ':!specs/286-ecosystem-naming'` → 0 hits. Residual risk: gate not yet stamped at review time; run `npm run gate` before finish.


## Resolutions

- **[low] frozen fixture snapshot** (`specs/221-graph-2d-return/flow-repo-samples/foam-reference.html`) — left as-is: it is a historical sample file, not active guidance.
- **[info] external lane-consumer regex on `FLOWINTEL WARNING`** — accepted residual risk: all Flow-repo consumers and tests use the shared `laneBrief.js` helper; no in-repo regex consumer was found, and companion repos were synced in the same session.
