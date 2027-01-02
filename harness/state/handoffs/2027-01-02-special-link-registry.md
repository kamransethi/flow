# 2027-01-02 - special-link-registry (spec 283)

Shipped spec 283: one generated linked-content registry for all diagram and non-diagram file-backed formats, with single-writer package/NLS contributions and exact renderer/extension parity checks. Full gate green; `flow-review` pass at Head `dfce0a61` recorded in `specs/283-special-link-registry/review.md`.

## Done

- Added `src/shared/linkedContentFormats.json` (spreadsheet, pdf, office, html) and `src/shared/linkedContentFormats.ts`; extended the registry generator/lib to validate both registries, project 10 diagram rows by reference plus 4 non-diagram rows into `src/shared/linkedContentRegistry.generated.ts`, and single-write non-diagram `package.json` custom editors/activation events/associations and `package.nls.json` display-name labels (missing/stale/orphan fail).
- Replaced the hand-maintained non-diagram view-type map in `graphFileTypes.ts` with the generated projection; consolidated renderer side-effect imports in `contentRenderers/registerAll.ts`; fixed `LinkedContentTableNode.renderMarkdown` to use node `format`; corrected stale `[label](path)` guidance to image syntax `![label](path)` in `syntaxRegistry.ts` and regenerated both flow-markdown skill copies.
- Added `src/__tests__/shared/linkedContentRegistry.test.ts` (validation, projection, lookups, fixture add-a-row generator/NLS/package journey, stale `--check`) and `src/__tests__/architecture/linkedContentRegistryParity.test.ts` (exact renderer id/extension parity, image-vs-bracket parsing, table fence); extended graphFileTypes/linkNavigation/syntaxRegistry/flowMarkdownSkill tests.
- Recorded ADR 0043 amending ADR 0021, regenerated ADR catalog, updated AGENTS/ABSTRACTIONS/WORKFLOW guidance, and re-verified the spec 215 acceptance evidence after the `editorExtensions.ts` surface change.

## Decisions

- Review Low findings dispositioned in `review.md`: lookup helpers kept as spec-mandated seam; uppercase-extension validation deferred; null table format theoretical; info on unchanged existing tests resolved in spec Files table.
- Out of scope as planned: wikilinks/embeds, note links, images, URLs, frontmatter hints, `linkGuardian`, renderer code in JSON, new formats/UI, unrelated drift.

## Checks run

- Focused Jest 13 suites / 231 tests; `npm run test:harness` 49 suites / 560 tests; `npm run lint:all`; `npm run lint:diagram-registry`; `npm run check:review-model`; Playwright acceptance verify for spec 215.
- Full `npm run gate` on final HEAD before finish; `flow-review` pass at `dfce0a61`.

## Notes

- The initial `flow-reviewer` dispatch returned empty without writing; a fresh dispatch completed the review and returned findings (verdict pass), and the artifact was recorded because its final write tool step stopped. Main checkout's pre-existing untracked `.specify/assessments/intel-ctrl-harness/` was left untouched.
