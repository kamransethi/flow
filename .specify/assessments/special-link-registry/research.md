# Idea Research: Unified special-link / linked-content format registry

- **Slug**: special-link-registry
- **Created**: 2027-01-02
- **Evidence confidence (overall)**: high (code facts); medium for maintainer demand (no user reports)

## Users & Demand

- Flow maintainers and agents adding or changing an embeddable file format must update several hand-maintained places in lockstep: renderer module + side-effect import, `package.json` custom editor, graph view-type map, syntax/agent docs, and sometimes host message handlers — [source: repo inspection; `src/webview/core/editorExtensions.ts:35-44`, `package.json`, `src/core/graph/graphFileTypes.ts:128-151`, `src/shared/syntaxRegistry.ts`] (confidence: high, cited)
- The owner explicitly asked for an assessment of a unified special-link registry after the diagram-workbench/save-treatment work — [source: owner message 2027-01-02 and `.specify/assessments/special-link-registry/intake.md`] (confidence: high, cited)
- No support tickets, telemetry or user complaints were found; demand is maintainer-facing and inferred from the code duplication and the owner ask — [source: repo has no issue tracker data in tree] (confidence: medium, assumption)

## Prior Art

- Spec 276 / ADR 0021 introduced the registry-driven diagram formats: `src/shared/diagramFormats.json` generates `diagramRegistry.generated.ts`, diagram `package.json` custom editors, NLS labels and the docs format table; `lint:diagram-registry` fails stale output and scans for legacy symbols/per-format router branches in five files — [source: `docs/adr/0021-registry-driven-diagram-formats.md`, `scripts/generate-diagram-registry.js`, `scripts/lib/diagramRegistry.js:685-748`] (confidence: high, cited)
- The diagram registry already covers 10 formats, including all linked-content diagram rows (`linkedFormat` for ofk, drawing, bpmn, dmn, form, drawio, openflow; `mermaid`, `d2`, `dot` use their own node/renderers) and carries extensions, cards, save/export/agent flags, modeler/CLI descriptors — [source: `src/shared/diagramFormats.json`, `src/shared/diagramFormats.ts:84-156`] (confidence: high, cited)
- Non-diagram linked-content formats use a separate runtime `ContentRenderer` registry (`registerRenderer`) populated by side-effect imports: spreadsheet (`.xlsx/.csv/.tsv`), office (`.docx/.pptx`), pdf (`.pdf`), html (`.html/.htm`); `.openflow.json` is a diagram row rendered by a document-style renderer — [source: `src/webview/extensions/contentRenderers/index.ts:6-22`, `spreadsheetRenderer.ts:210-231`, `documentRenderer.ts:99-140`, `editorExtensions.ts:35-44`] (confidence: high, cited)
- Link opening has a diagram router driven by the registry (`diagramOpenRouter.ts:24-61`, `linkNavigation.ts:96-107`) plus hand-written branches for PDF, Markdown note links, images and generic graph view types (`linkNavigation.ts:109-164`, `graphFileTypes.ts:128-151`, `fileHandlers.ts` `OPEN_DRAWIO_FILE`/`OPEN_SYSTEM_IMAGE_VIEWER`) (confidence: high, cited)
- Wikilinks and note links have their own syntax/resolution/rendering pipelines (`wikilinkSyntax.ts`, `noteResolution.ts`, `wikilinkHandler.ts`, `WikilinkNode.ts`, `MarkdownFileLinkNode.ts`, `noteExtensions.ts:11-17`); rename/heading rewrite lives in `linkGuardian` (`renameEditPlan.ts`, `core/graph/markdownLinkRename.ts`) and applies across Markdown links/wikilinks rather than per format (confidence: high, cited)
- Existing drift: `syntaxRegistry.ts:307,347,361,375,389` documents standalone `[label](path)` file links for ofk/drawing/bpmn/dmn/form, but the parser only converts standalone image syntax `![alt](path)` and leaves `[text](path)` as a plain link (`linkedContentExternalParser.ts:54-72`, `LinkedContentNode.ts:1020-1025`; `linkImageRules.test.ts:70-85`, `linkedContentExternalParser.test.ts:25`) (confidence: high, cited)
- Closest prior art in this repo is the document-model parity test: it enumerates schema nodes/marks and requires each serialization pipeline to handle or explicitly ignore them (`src/__tests__/architecture/documentModelParity.test.ts`) — a pattern for a parity check without generating renderer code (confidence: high, cited)

## Market & Context

- Flow runs inside VS Code and splits extension-host and sandboxed-webview processes; `src/shared/` is types-only/data and handler functions cannot live there (`AGENTS.md § Runtime: two processes, never mixed`; architecture lint rules) — [source: `AGENTS.md`, `src/shared/markdownExtensions.ts:1`] (confidence: high, cited)
- The cost of doing nothing is recurring maintenance friction and stale agent guidance; there is no immediate user-facing failure beyond the existing wrong standalone-link guidance — [source: repo inspection] (confidence: medium, cited/assumption)

## Data & Constraints

- 10 diagram rows in `diagramFormats.json`; 4 non-diagram linked renderer formats (spreadsheet, office, pdf, html) with 9 non-diagram extensions; non-diagram custom editors (`flow.spreadsheet`, `flow.pdf`, `flow.office`, `flow.htmlOutline`) are hand-listed in `package.json` and again in `graphFileTypes.ts:128-139` (confidence: high, cited)
- Diagram registry validation enforces per-interaction rules (text/canvas/modeler/external); non-diagram formats do not fit those categories without a new row kind, so shoehorning them into `diagramFormats.json` as-is would fail validation (`scripts/lib/diagramRegistry.js:54-228`) (confidence: high, cited)
- Generated files must be produced by their generators; new guardrail lints follow the `harness/checks` + `package.json` script + gate/lint:all pattern (`AGENTS.md § Scope`, `docs/adr/0021-registry-driven-diagram-formats.md`) (confidence: high, cited)
- Renderers are DOM/code modules (`ContentRenderer` functions); a JSON table can declare identity/extensions/host-open/capability metadata but cannot replace renderer functions (`src/webview/extensions/contentRenderers/types.ts:50-147`) (confidence: high, cited)
- `package.json` custom editor generation already exists for diagram view types and preserves non-managed entries (`scripts/lib/diagramRegistry.js:550-640`), so extending/parallelising it is feasible without changing unrelated contributors (confidence: high, cited)
- Adding a file-backed embeddable format also touches: renderer registration and side-effect import (`contentRenderers/index.ts:7-24`, `editorExtensions.ts:37-46`), diagram registry row or documentRenderer + package custom editors + graph view types (`contentRenderers/documentRenderer.ts:137-140`, `package.json:988-1053`, `graphFileTypes.ts:14-100,127-137`), binary read short-circuit (`linkedContentHandler.ts:30-44`), parser extension lists (`linkedContentExternalParser.ts:19-50`), container icon map and spreadsheet-only table fence (`LinkedContentNode.ts:51-56,1105-1110`), export visitor (`documentSerializer/extensions/linkedContent/serialize.ts:17,108-200`), graph/wikilink extension lists (`graphFileTypes.ts`, `wikilinkHandler.ts:45`, `noteExtensions.ts`), host round-trip messages/events if needed, and `syntaxRegistry.ts` (confidence: high, cited from inventory)
- Additional drift found in the same surfaces: `ContentRenderer` type comment still says external serialization uses `[name](path)` (`contentRenderers/types.ts:117-118`) while save writes `![name](path)` (`LinkedContentNode.ts:1018-1024`); table renderer node hardcodes ```spreadsheet ( `LinkedContentNode.ts:1105-1110`); export visitor handles only `diagramLinkedPreviewFormats()` plus `form`/`spreadsheet` and warns `Unknown format` for other linked formats (`serialize.ts:17,108-200`); image extension lists diverge across parser (`linkedContentExternalParser.ts:19-32` includes `.avif`), `linkNavigation.ts:108-120`, `graphFileTypes.ts:37-48`, and `wikilinkHandler.ts:45`; `.openflow.json` is declared as diagram row `ofk-canvas` and again as document renderer `openflow` (`documentRenderer.ts:128-135`) and is missing from the indexer multi-dot suffix list (`core/graph/indexer.ts:554`); `drawioRenderer`/`documentRenderer` default filename use 0-based index while the container uses 1-based (`LinkedContentNode.ts:31-37`) (confidence: high, cited)

## Evidence Against the Idea

- Most of the proposed fields in the agent's sketch have no consumer today — MIME/URL schemes, frontmatter hints, priority/conflict rules, conversion targets, missing-file fallback, airgap rules, Save/Apply wording — and Save/Apply wording is already shared UI (`panelSave`, `rendererCard`); a large schema would be speculative bloat and a second source of truth (confidence: high, cited)
- The 10 diagram rows already have a declarative source and generator; duplicating their engine fields in a new `specialLinkFormats.json` would recreate the same drift it aims to remove — the new registry must reference diagram rows or extend the existing one, not copy (confidence: high, cited)
- Link integrity/rename rewrite is generic across Markdown links/wikilinks (`linkGuardian`), not per file format; putting it in a per-format registry would misplace ownership (confidence: high, cited)
- A single registry covering *all* special links (wikilinks, Markdown links, images, URLs, embeds) would cross host/webview boundaries and touch many parsers; the cost is likely far above the maintainer pain being solved (confidence: medium, reasoned)
- A parity-only check (no new JSON) could remove most drift risk for a fraction of the work, though it leaves identity/extensions declared in multiple places (confidence: medium, reasoned)

## Gaps & Open Questions

- [NEEDS CLARIFICATION: Should "special links" be scoped to file-backed linked-content formats (diagrams + spreadsheet/office/pdf/html) or include wikilinks, Markdown note links, images and URL schemes?]
- [NEEDS CLARIFICATION: Should non-diagram `package.json` custom editors be generated from the registry (as diagram ones are) or lint-checked against it?]
- [NEEDS CLARIFICATION: Should the registry extend `diagramFormats.json` (e.g. a second top-level section) or live in a new `linkedContentFormats.json` that references diagram ids?]
- [NEEDS CLARIFICATION: Is the standalone `[label](path)` `syntaxRegistry` guidance stale docs to correct, or a parser behaviour gap to restore?]
- [NEEDS CLARIFICATION: Should `ContentRenderer` metadata fields (`requiresExternal`, `previewOnly`, `contentType`, `fileExtension(s)`, `label`) be derived from the registry or stay in renderer code with a parity check?]

## Sources

- Repo inspection at worktree `/srv/dev/workspaces/Flow/.opencode/worktrees/special-link-registry` (base `develop` `395ddb79`), 2027-01-02 — local source, not a URL.
- `.specify/assessments/special-link-registry/intake.md` — owner message and prior agent assessment, 2027-01-02.
