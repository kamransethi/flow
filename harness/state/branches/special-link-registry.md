# Branch note — special-link-registry

## Session 2027-01-02 (assessment + plan only)

- Ran `flow-assess` under `.specify/assessments/special-link-registry/` (intake → research → define → shape → decide); verdict **go** for Option A: scoped file-backed linked-content registry + parity checks, not a universal special-link registry.
- Created `specs/283-special-link-registry/` at Head `e37ef7dd`; status Draft, all implementation tasks unchecked. Assessment and spec artifacts committed and branch pushed.
- Chosen design: keep `diagramFormats.json` as the diagram source; add `linkedContentFormats.json` for spreadsheet/office/pdf/html; extend the existing registry generator to project all 10 diagram rows + 4 non-diagram rows into `linkedContentRegistry.generated.ts`, generate non-diagram `package.json` custom editors, replace `graphFileTypes` non-diagram view-type map, add jsdom renderer/extension parity, fix `syntaxRegistry`/`ContentRenderer` standalone `[label](path)` guidance to image syntax `![label](path)` and regenerate skills; record ADR 0043 amending 0021.
- Out of scope: wikilinks/embeds, Markdown note links, images, URL schemes, frontmatter hints, `linkGuardian`, renderer/handler code in JSON, speculative capability fields, new formats/UI; unrelated drift recorded in research as follow-ups (image extension lists, `.openflow.json` indexer suffix, default-filename index, `EMPTY_ICON`/export special cases).
- Focused checks on the spec commit: `npm run lint:specs` (101 specs OK), `npm run lint:docs` (631 files OK).
- Advisory `flow-spec-reviewer` wrote `specs/283-special-link-registry/spec-review.md` itself: verdict **pass** at `b7184eeb`, with one Low (PDF `#page` wording) and one Info (collision wording) fixed after review; the spec-review harness/commands were verified read-only only.
- Owner approved shipping spec 283; implementation committed at `dfce0a61` (T001–T006), verified with focused Jest, harness tests, `lint:all` and spec 215 Playwright acceptance. `flow-reviewer` pass at `dfce0a61` recorded in `specs/283-special-link-registry/review.md`.
- Next: run `npm run gate` on final HEAD, then `npm run feature:finish` and leave the worktree.
