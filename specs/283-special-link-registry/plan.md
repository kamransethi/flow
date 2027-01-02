# Implementation Plan: special-link-registry

**Spec**: [spec.md](spec.md)
**Created**: 2027-01-02

## Approach

- Keep `src/shared/diagramFormats.json` as the engine/modeler/CLI source. Add `src/shared/linkedContentFormats.json` for the four non-diagram file-backed linked-content formats (`spreadsheet`, `office`, `pdf`, `html`) with minimal fields: `id`, `label`, `extensions`, `fileEditor`, `editorDisplayName`. <!-- lint-docs-ignore -->
- Extend the existing diagram registry generator (`scripts/lib/diagramRegistry.js`, `scripts/generate-diagram-registry.js`) to validate the new JSON, project the 10 diagram rows by reference (`rendererId = card.linkedFormat ?? id`, `diagramFormatId = id`) plus the 4 non-diagram rows into `LINKED_CONTENT_FORMATS`, emit `src/shared/linkedContentRegistry.generated.ts`, and manage all linked-content custom editors in the existing `package.json` and `package.nls.json` passes (preserving unrelated entries such as `flow.editor`). Keep `generate:diagram-registry` / `lint:diagram-registry` as the single generator/check entry and document that it covers both sources. <!-- lint-docs-ignore -->
- Add `src/shared/linkedContentFormats.ts` with pure lookups (`linkedContentFormatById`, `linkedContentFormatForFilePath`, `linkedContentFormatByRendererId`, view-type map) in the same style as `diagramFormats.ts`. <!-- lint-docs-ignore -->
- Replace the hand-maintained `NON_DIAGRAM_EDITOR_VIEW_TYPES` map in `graphFileTypes.ts` with the generated linked-content view types (keep note `.md/.markdown` and attachment/binary/image lists). `linkNavigation.ts` keeps its existing PDF/diagram/image branches and routes other files through `graphEditorViewTypeFor`.
- Consolidate renderer side-effect imports in `src/webview/core/editorExtensions.ts` behind `contentRenderers/registerAll.ts`; add a jsdom parity test importing it and asserting exact id/extension parity with the generated rows. Fix `LinkedContentTableNode.renderMarkdown` to use node `format`. <!-- lint-docs-ignore -->
- Correct `SYNTAX_FEATURES` guidance/samples for `ofk`, `drawing`, `bpmn`, `dmn`, `form` to standalone image syntax `![label](path)`, fix the `ContentRenderer` comment, and run `npm run generate:skills`.
- Record the pattern in ADR 0043 (amends 0021, update `amendedBy` on 0021), update AGENTS invariant/write scope, ABSTRACTIONS and WORKFLOW command notes.

## Architecture and contracts

- No product runtime messages, payloads or persistence change. Shared layer stays types/data-only: JSON + pure helpers + generated constants; renderer functions remain in `src/webview/`, host handlers unchanged.
- Combined registry rows carry `id` (renderer format id), `label`, `extensions`, `fileEditor`, `source: "diagram" | "linked-content"` (or equivalent `diagramFormatId: string | null`), and for managed non-diagram rows `editorDisplayName`. Diagram rows own engine/modeler/CLI data; linked-content projection carries only the shared identity/open fields.
- Generator validation: unique ids across rows; unique extensions across diagram + non-diagram rows (diagram list wins collisions fail loudly); non-empty label; non-empty dotted extensions; `fileEditor` and `editorDisplayName` non-empty strings; no diagram row duplicated in `linkedContentFormats.json`. <!-- lint-docs-ignore -->
- `package.json` managed view types expand from diagram-only to all linked-content view types with deterministic ordering: `flow.editor` stays first, non-diagram entries follow in registry order, diagram entries follow in existing order. Activation events and `workbench.editorAssociations` update for non-diagram extensions like diagram ones; `package.nls.json` owns the `customEditor.<viewType>.displayName` values for all managed rows (missing, stale or orphan keys fail the check).
- `ContentRenderer` metadata stays in code; the parity test asserts registered format id and extension set (`fileExtension` ∪ `fileExtensions` equals the generated row extensions, no allowlist — an extra variant must be declared in the row) match generated rows. Renderer labels and flags (`requiresExternal`, `previewOnly`, `contentType`) stay renderer-owned because card labels differ from registry labels (e.g. Excalidraw row vs "Drawing" renderer).
- ADR: new ADR 0043 records linked-content registry ownership and amends ADR 0021 per the ADR amendment rule.

## Files and layers

- Shared/registry data: `src/shared/linkedContentFormats.json` (new), `src/shared/linkedContentRegistry.generated.ts` (generated), `src/shared/linkedContentFormats.ts` (new), `src/shared/diagramFormats.json` (unchanged unless generator validation needs a doc note), `src/shared/syntaxRegistry.ts`. <!-- lint-docs-ignore -->
- Generator/check: `scripts/lib/diagramRegistry.js`, `scripts/generate-diagram-registry.js`; outputs `package.json`, `package.nls.json`, generated TS.
- Host/graph: `src/core/graph/graphFileTypes.ts`; verify `src/editor/utils/linkNavigation.ts` unchanged behavior.
- Webview/editor: `src/webview/core/editorExtensions.ts`, new `src/webview/extensions/contentRenderers/registerAll.ts`, `src/webview/extensions/contentRenderers/types.ts` (comment), `src/webview/extensions/LinkedContentNode.ts` (table fence format). <!-- lint-docs-ignore -->
- Agent/docs: `skills/flow-markdown/SKILL.md` and `.opencode/skills/flow-markdown/SKILL.md` via `npm run generate:skills`; new ADR 0043 plus `docs/adr/0021-registry-driven-diagram-formats.md` (`amendedBy`), `docs/adr/README.md`, `docs/adr/adr-catalog.tsv` via `npm run adr:new` / catalog generator; `AGENTS.md`, `harness/docs/ABSTRACTIONS.md`, `harness/docs/WORKFLOW.md`.
- Tests: Jest / jsdom: new `src/__tests__/shared/linkedContentRegistry.test.ts` (fixture-based validation/projection/generator package+NLS parity using temp source/package copies or lib calls, never mutating the real `package.json`), new `src/__tests__/architecture/linkedContentRegistryParity.test.ts` (jsdom renderers, parser `![alt]` vs `[text]`, table fence, id/extension metadata parity); extend `src/__tests__/shared/diagramRegistry.test.ts`, `src/__tests__/editor/linkNavigation.test.ts`, `src/__tests__/features/flow/graphFileTypes.test.ts`, `src/__tests__/services/markdownSyntax/syntaxRegistry.test.ts`, `src/__tests__/services/markdownSyntax/flowMarkdownSkill.test.ts`, `src/__tests__/integration/linkImageRules.test.ts`; harness Jest for any generator/check helper if script tests are added. <!-- lint-docs-ignore -->
- Spec/state: `specs/283-special-link-registry/*`, `harness/state/handoffs/` and `harness/state/feedback/` on implementation.

## Risks and out of scope

- Risk: generated module and package contributions partly duplicate `diagramRegistry.generated.ts`; mitigate by projecting diagram rows by reference and asserting identity (`diagramFormatId`, extensions, viewType) in tests rather than copying engine data.
- Risk: two generator passes fighting over `package.json`; mitigate by extending the existing single generator/writer and asserting idempotence plus preservation of `flow.editor` and diagram entries.
- Risk: importing all renderers in jsdom may pull DOM-heavy modules or side effects; if a module needs a browser shim, keep `registerAll.ts` a plain import list and test in jsdom; if impossible, fall back to a static manifest generated from renderer sources but still assert every row has a renderer. <!-- lint-docs-ignore -->
- Risk: `package.json` order changes could affect tests/snapshots; deterministic ordering and existing custom editor order assertions cover it.
- Out of scope: universal link kinds (wikilinks/embeds, Markdown note links, images, URL schemes, frontmatter hints), `linkGuardian`, renderer/handler code in JSON, speculative capability fields, new formats/UI, and the unrelated pre-existing drift recorded in the assessment (divergent image-extension lists, `.openflow.json` indexer suffix, default-filename index mismatch, `EMPTY_ICON`/export special cases). No Playwright/E2E/visual change is expected; the gate's required levels plus focused Jest and `flow-reviewer` cover this `src/shared/` change.
