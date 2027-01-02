# 2027-01-02 - changelog [Unreleased] (branch `changelog-unreleased`)

Wrote `CHANGELOG.md` `[Unreleased]` for user-facing work landed on `origin/develop` after `v2026.12.3101` (2026-12-31). Branch only writes the changelog and this handoff; no version bump, tag, publish, deploy or merge.

## Included (traceable to landed spec/code)

- Spec 275 `diagram-save-host-apply` — commits `7374af57`, `66d80892` (host fence apply, full-width active-column block editors, linked file routing; `src/editor/diagramFenceApply.ts`, handlers).
- Spec 276 `unified-diagram-experience` — commits `a46eb071`, `9ab46000`, `78ce184c`, `8138ad96` (registry rows in `src/shared/diagramFormats.json`, shared workbench `src/webview/text-diagram-workbench/`, host fence apply/direct file sync, card cues, canvas top-bar Save, draw.io external routing, capability-driven export/agent tools).
- Spec 277 `diagram-workbench-refinements` — commit `a730882a` (top-toolbar actions/status, wheel zoom persistence, fold/resizable source pane, Edit in IDE guard/collapse, clickable diagnostics, conflict reload, Copy SVG, empty state).
- Spec 281 `diagram-save-treatment` — commits `08105ccb`, `f00eac88` (modeler file Save/status/shortcut/Retry, block dirty tag, Excalidraw and OpenFlowKit canvas save status/failure, shared helper reuse).
- Specs 279 `review-harness` and 282 `reviewer-validation-fixes` — commits `52b8bc1f`, `a84780c2`, `312a4267`, `95fa0a33` — one internal harness line only in the changelog.

## Excluded

- **Spec 278 `file-is-truth-apply-to-note`** — excluded despite `Implemented` status on `develop`: only its spec artifacts landed (`1dc5ceaf`, `7294e516`, `a1b25a9a`); implementation is uncommitted in `.opencode/worktrees/file-is-truth-apply-to-note` at base `f931a186`. On `origin/develop` there is no `src/editor/blockSourceApply.ts`, no `blockApplyResult`, and `spreadsheetHandler.ts` still opens `ViewColumn.Beside`. Nothing from spec 278 shipped in this release.
- **Spec 280 `pending-merge-train`** — Draft coordination record only (no runtime feature).
- **Spec 283** — not on `origin/develop`; exists only on unmerged `origin/special-link-registry`.
- **`fix-crlf-lane-hygiene`** — unmerged (`origin/develop..origin/fix-crlf-lane-hygiene`: `465affdc`, `27231701`, `490bc18f`, `f621f4a0`, `8d099fb2`); not merged, no changelog entry.
- **`special-link-registry`** — unmerged (`origin/develop..origin/special-link-registry`: `349d7614`, `b7184eeb`, `7d8206b2`, `e37ef7dd`); not merged, no changelog entry.
- **`docs-changelog-overnight`** — separate unmerged worktree/branch observed; untouched, not included.

## Checks

- `npm run lint:docs` — OK (627 files).
- `npm run lint:specs` — OK (100 specs; existing no-spec-review advisories only).
- `npm run lint:encoding` — OK (no encoding corruption in changed files).
- `npm run lint:review` — OK (no mandatory review paths changed).
- `docsDelta.unreleasedEmpty` — `false`.

## Residuals

- Spec 278's `spec.md`/tasks on `develop` claim `Implemented` while its code is not on `develop`; its owner must land the worktree or correct the record.
- Unmerged conflict branches remain untouched as instructed; worktree `.opencode/worktrees/changelog-unreleased` left on branch `changelog-unreleased` pushed to origin.
