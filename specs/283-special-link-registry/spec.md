# Feature Specification: special-link-registry

**Spec**: `283-special-link-registry`
**Mockup**: `(manual)`
**Created**: 2027-01-02
**Status**: Draft
**Workflow**: spec-kit
**Surfaces**: none (internal, linked-content format registry and guardrail lints; no product UI)
**Default state**: On by default — no feature flag. The registry, generated contributions and parity checks apply to every build and validation run.
**Visual evidence**: none (no UI change)
**Distinct from**: spec 276 by extending the registry pattern from diagram formats to the four non-diagram file-backed linked-content formats (spreadsheet, office, pdf, html) and adding renderer/custom-editor/graph/syntax parity plus the stale standalone-link guidance fix, without replacing the diagram engine/modeler/CLI registry.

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

- **Goal**: give Flow one truthful declaration of its file-backed linked-content formats and make drift between that declaration and the renderer, host editor, graph/routing and syntax surfaces fail a check instead of shipping silently.
- **Scope**: a declarative registry for non-diagram linked-content formats (spreadsheet, office, pdf, html) projected together with the existing diagram rows from `src/shared/diagramFormats.json`; a generated shared module with lookup helpers; generator/lint validation and non-diagram `package.json` custom-editor contributions; graph view types consuming the generated projection; renderer-registration parity and the hardcoded spreadsheet fence fix; stale standalone-link syntax guidance and regenerated skills; the pattern recorded in an ADR and guidance docs.
- **Assumptions / exclusions**: "special link" is scoped to file-backed linked-content/embeddable formats (the 10 diagram rows plus spreadsheet, office, pdf, html), not wikilinks, Markdown note links, images, external URLs or frontmatter hints; diagram engine/modeler/CLI fields stay in `src/shared/diagramFormats.json` and are referenced, not copied; renderer/host handler functions stay code; standalone `[label](path)` is stale documentation and stays a plain Markdown link (no parser behavior change); `linkGuardian` rename/heading logic and speculative capability fields stay out of scope. Prior assessment: `.specify/assessments/special-link-registry/decision.md` (verdict `go`).
- **Confirmed paraphrase**: the owner accepted the assessment-first recommendation and asked for a spec-review-agent-reviewed plan of what should be done before implementation.

## Approaches considered

- **Option 1 (chosen) — scoped linked-content registry + parity**: keep `diagramFormats.json` as the diagram source, add a small `linkedContentFormats.json` for the four non-diagram formats, project combined rows into a generated shared module, generate/check host-editor contributions and graph view types, add renderer/syntax parity tests and fix the stale standalone-link guidance.
- **Option 2 — parity lint/tests only, no new registry**: assert consistency across existing renderer, `package.json`, graph and syntax lists. Smaller, but leaves format identity/extensions declared in several places and no single declaration to build on.
- **Option 3 — universal special-link registry**: one table for every link-like construct including wikilinks/embeds, Markdown links, images, URL schemes, frontmatter hints, priorities and link integrity. Rejected: large cross-process rewrite, duplicates `linkGuardian`/resolvers, and most fields have no current consumer.
- **Rejected field scope**: MIME/URL schemes, frontmatter hints, priority/conflict rules, conversion targets, missing-file fallback, airgap rules and per-format Save/Apply wording are omitted because they have no consumer today (Save/Apply wording is shared UI).

## Problem

Linked-content format support is declared across the diagram registry, webview content-renderer modules and side-effect import list, hand-maintained `package.json` custom editors, graph editor view types, syntax/agent guidance and link-opening branches. Adding or changing a format means finding and updating all of them with no parity check; the surfaces have already drifted (`syntaxRegistry` and the `ContentRenderer` comment claim standalone `[label](path)` links embed files while the parser/tests require `![alt](path)`, and `LinkedContentTableNode` hardcodes the spreadsheet fence).

## User scenarios

- As a maintainer adding or changing a file-backed linked-content format, I declare it once and the generated module, custom editor contribution and graph/routing view types stay consistent; a missing renderer, editor, extension or syntax entry fails a check.
- As an agent or docs consumer, the syntax guidance tells me the truth about how to link a diagram/document file (standalone image syntax `![label](path)`), not a form the parser ignores.
- As a Flow owner, I get the registry-consistency benefit without a universal link rewiring, duplicate diagram engines or speculative schema fields.
- As a user of existing formats, every diagram/document/spreadsheet embed and open action behaves exactly as before.

## Requirements

- **FR-001**: Add `src/shared/linkedContentFormats.json` with one row per non-diagram file-backed linked-content format (initially `spreadsheet`, `pdf`, `office`, `html` in current `package.json` order), declaring at least id, label, extensions, host `fileEditor` view type and custom-editor display name. The generator validates rows (unique ids, unique extensions across diagram + non-diagram rows, required fields, valid `fileEditor`) and projects diagram rows from `src/shared/diagramFormats.json` by reference (`card.linkedFormat ?? id` for the renderer id, keeping `diagramFormatId`) into a generated `src/shared/linkedContentRegistry.generated.ts`; pure lookup helpers live in `src/shared/linkedContentFormats.ts`. No diagram engine/modeler/CLI fields are duplicated. <!-- lint-docs-ignore -->
- **FR-002**: Extend the registry generator/check (`npm run generate:diagram-registry`, `npm run lint:diagram-registry`, included in `lint:all`) to validate `linkedContentFormats.json`, emit the generated linked-content module, and manage `package.json` custom editors, activation events, editor associations and the matching `package.nls.json` `customEditor.<viewType>.displayName` keys for the non-diagram rows in the same single-writer pass, preserving unrelated contributions (`flow.editor` etc.) and existing diagram contributions. Stale generated/NLS output or invalid registry data fails the check.
- **FR-003**: Replace the hand-maintained non-diagram editor view-type map in `src/core/graph/graphFileTypes.ts` with the generated linked-content view-type projection (keeping note `.md/.markdown` handling, graph attachment/binary/image lists and the existing open routing in `src/editor/utils/linkNavigation.ts`; PDF `#page` parsing stays in `src/shared/pdfLink.ts`, PDF tab opening in `src/editor/pdf/pdfPanels.ts`, and image special paths stay in `linkNavigation.ts`).
- **FR-004**: Consolidate content-renderer side-effect imports into one registration module used by `src/webview/core/editorExtensions.ts` and tests; add a jsdom architecture test that imports all renderers and asserts the registered format ids and file extensions exactly match the generated linked-content rows (failing on missing, extra or orphan renderers/extensions). Derive `LinkedContentTableNode.renderMarkdown` from its node `format` instead of hardcoding `spreadsheet`, and keep `ContentRenderer` identity metadata (`format`, `fileExtension`/`fileExtensions`) parity-checked against the registry. Renderer labels and behavior flags (`requiresExternal`, `previewOnly`, `contentType`) stay renderer-owned UI/code metadata (for example the Excalidraw card label "Drawing" differs from the diagram row label "Excalidraw").
- **FR-005**: Correct the stale standalone-link guidance: update `SYNTAX_FEATURES` entries/samples for `ofk`, `drawing`, `bpmn`, `dmn` and `form` to standalone image syntax `![label](path)` matching `linkedContentExternalParser`, fix the `ContentRenderer` type comment, run `npm run generate:skills` to refresh generated skill blocks and dogfood copies, and add assertions that the old `[label](path)` standalone-link guidance is gone.
- **FR-006**: Record the registry pattern in a new ADR that amends ADR 0021 (with `amendedBy` updated on 0021 and the ADR catalog regenerated) and update the AGENTS invariant/write-scope guidance plus `harness/docs/ABSTRACTIONS.md` and relevant recipe/command docs (generated `lint:diagram-registry` covers both registries).
- **FR-007**: Prove the change with focused Jest/architecture/harness checks, `npm run lint:all`, `npm run check:review-model`, the mandatory `flow-reviewer` artifact covering `src/shared/` changes, and `npm run gate` on the final HEAD; record the advisory spec review in `spec-review.md` before implementation.

## Clarifications

- Scope decision (assessment decision 2027-01-02): file-backed linked-content formats only; wikilinks, Markdown note links, images, URLs, frontmatter hints and `linkGuardian` are out of scope.
- Storage decision: a separate `linkedContentFormats.json` references diagram rows from `diagramFormats.json`; diagram rows are projected at generation time, never duplicated.
- Package decision: non-diagram `package.json` custom editors, activation events and editor associations are generated from the registry by the existing registry generator (single writer), with unrelated entries preserved.
- Behavior decision: the parser rule stays `![alt](path)`; standalone `[label](path)` stays a plain Markdown link and the stale docs are corrected.
- Renderer metadata decision: renderer functions and flags stay in code; identity/extensions/label are parity-checked against the registry.

## Acceptance criteria

- **AC-001** (Journey, FR-001, FR-002): a fixture-based registry test (temporary source/package copies or generator lib calls, never mutating the real `package.json`) proves the real maintainer journey — adding/changing a row via the generator refreshes the generated module and contribution output; the check accepts valid data and fails on duplicate id/extension, diagram extension collision, missing field or stale generated output; half-wired rows fail parity in AC-002/AC-004.
- **AC-002** (FR-002): `package.json` custom editors, activation events, editor associations and `package.nls.json` display-name keys match the generated non-diagram rows, with deterministic `customEditors` order (`flow.editor` preserved, non-diagram rows in registry order, diagram rows in existing order); generator output is idempotent; `npm run lint:diagram-registry` and `npm run lint:all` pass.
- **AC-003** (FR-003): `graphFileTypes` and `linkNavigation` tests cover `.xlsx/.csv/.tsv` → `flow.spreadsheet`, `.docx/.pptx` → `flow.office`, `.pdf` → PDF handling, `.html/.htm` → `flow.htmlOutline` and all diagram view types from the generated projection; no hand-maintained non-diagram view-type map remains.
- **AC-004** (Journey, FR-004): a jsdom test using the production editor renderer registration asserts exact format-id and extension-set parity (renderer `fileExtension` ∪ `fileExtensions` equals the generated row's extensions, with no allowlist — an extra variant must be declared in the row) between registered content renderers and `LINKED_CONTENT_FORMATS`, fails on a missing/extra format or extension, parses standalone `![alt](path)` to the right linked-content format while `[label](path)` stays a plain link, and verifies table-node markdown uses the node's format (not a hardcoded `spreadsheet`).
- **AC-005** (FR-005): syntax-registry and generated-skill tests assert ofk/drawing/bpmn/dmn/form guidance uses image-syntax standalone links, contains no stale standalone `[label](path)` file-link claim (scoped to those format entries so legitimate `[text](url)` external-link guidance is unaffected), and `npm run generate:skills -- --check` is current.
- **AC-006** (FR-006): the new ADR file with `amends: ["0021"]`, ADR 0021 `amendedBy`, generated catalog and updated AGENTS/ABSTRACTIONS/docs pass `lint:adr-catalog` and `lint:docs`.
- **AC-007** (FR-007): `npm run test:harness`, focused Jest suites, `npm run lint:all`, `npm run check:review-model`, the `flow-reviewer` `review.md` artifact and `npm run gate` pass on the final HEAD; `spec-review.md` exists before implementation.

## Out of scope

- Universal special-link handling: wikilinks/embeds, Markdown note links (`MarkdownFileLinkNode`), images, external URL schemes, frontmatter hints or link-priority rules.
- Link integrity/rename/heading rewrite rules (`linkGuardian`); these remain cross-cutting.
- Moving renderer functions, host providers or message handlers into JSON; replacing `diagramFormats.json` engine/modeler/CLI data or its generator.
- New linked-content formats, product UI changes, or new capability fields without a current consumer (MIME/URL schemes, priority/conflict rules, conversion targets, airgap rules, missing-file fallback, per-format Save/Apply wording).
- Unrelated pre-existing drift recorded in the assessment as follow-up notes: divergent image extension lists (`linkedContentExternalParser` vs `linkNavigation`/`graphFileTypes`/`wikilinkHandler`), `.openflow.json` indexer title suffix, default-filename 0/1-based index mismatch, `EMPTY_ICON`/export-format special cases unless touched directly.

## Testing

- Layer: `harness/docs/TESTING.md § Which layer verifies your change?` — shared/registry unit tests, jsdom architecture/editor parity tests, node/harness generator checks and docs lints; no Playwright/E2E/visual change (internal only).
- Proof: `npm run generate:diagram-registry`, `npm run lint:diagram-registry`, `npm run generate:skills -- --check`, focused Jest (`src/__tests__/shared/linkedContentRegistry.test.ts`, `src/__tests__/architecture/linkedContentRegistryParity.test.ts`, `src/__tests__/shared/diagramRegistry.test.ts`, `src/__tests__/editor/linkNavigation.test.ts`, `src/__tests__/features/flow/graphFileTypes.test.ts`, `src/__tests__/services/markdownSyntax/syntaxRegistry.test.ts`, `src/__tests__/services/markdownSyntax/flowMarkdownSkill.test.ts`, `src/__tests__/integration/linkImageRules.test.ts`), `npm run test:harness`, `npm run lint:all`, `npm run check:review-model`, `npm run gate`. <!-- lint-docs-ignore -->
- Map: AC-001/AC-002 → registry unit + generator tests and `lint:diagram-registry`; AC-003 → `graphFileTypes`/`linkNavigation` tests; AC-004 → jsdom architecture/editor parity + `linkImageRules`; AC-005 → syntax/skill tests; AC-006 → `lint:adr-catalog`, `lint:docs`; AC-007 → commands above plus `review.md` and `spec-review.md`.

## Files

| File | Role |
| --- | --- |
| `src/shared/linkedContentFormats.json` | New declarative rows for spreadsheet, office, pdf and html linked-content formats <!-- lint-docs-ignore --> |
| `src/shared/linkedContentFormats.ts` | Pure lookup helpers over the generated projection <!-- lint-docs-ignore --> |
| `src/shared/linkedContentRegistry.generated.ts` | Generated combined linked-content rows and maps <!-- lint-docs-ignore --> |
| `src/shared/diagramFormats.json`, `src/shared/diagramFormats.ts` | Diagram source referenced by the projection; existing helpers kept |
| `scripts/lib/diagramRegistry.js`, `scripts/generate-diagram-registry.js` | Registry validation/projection, generated module and package contribution updates |
| `package.json`, `package.nls.json` | Regenerated non-diagram custom editors, activation events and editor associations |
| `src/core/graph/graphFileTypes.ts` | Consume generated linked-content view types |
| `src/editor/utils/linkNavigation.ts` | Keep existing open routing over the registry projection; verify PDF/diagram/image paths |
| `src/webview/core/editorExtensions.ts` | Import the single renderer registration module <!-- lint-docs-ignore --> |
| `src/webview/extensions/contentRenderers/registerAll.ts` | New side-effect registration module used by editor and tests <!-- lint-docs-ignore --> |
| `src/webview/extensions/contentRenderers/types.ts` | Correct stale external serialization comment and assert metadata parity |
| `src/webview/extensions/LinkedContentNode.ts` | Use node `format` for table fence serialization |
| `src/shared/syntaxRegistry.ts` | Correct standalone image-syntax guidance and samples |
| `skills/flow-markdown/SKILL.md`, `.opencode/skills/flow-markdown/SKILL.md` | Regenerated skill blocks/dogfood copies <!-- lint-docs-ignore --> |
| `src/__tests__/shared/linkedContentRegistry.test.ts`, `src/__tests__/architecture/linkedContentRegistryParity.test.ts` | New registry and renderer/editor parity tests <!-- lint-docs-ignore --> |
| `src/__tests__/shared/diagramRegistry.test.ts`, `src/__tests__/editor/linkNavigation.test.ts`, `src/__tests__/features/flow/graphFileTypes.test.ts`, `src/__tests__/services/markdownSyntax/syntaxRegistry.test.ts`, `src/__tests__/services/markdownSyntax/flowMarkdownSkill.test.ts`, `src/__tests__/integration/linkImageRules.test.ts` | Extend existing registry, routing and guidance assertions |
| `docs/adr/0021-registry-driven-diagram-formats.md`, new `docs/adr/0043-linked-content-format-registry.md`, `docs/adr/README.md`, `docs/adr/adr-catalog.tsv` | New/amended ADR and regenerated catalog <!-- lint-docs-ignore --> |
| `AGENTS.md`, `harness/docs/ABSTRACTIONS.md`, `harness/docs/WORKFLOW.md` | Registry ownership, write-scope and command guidance |
| `specs/283-special-link-registry/*`, `.specify/assessments/special-link-registry/*` | Spec artifacts, assessment record, reviews and cost row |
