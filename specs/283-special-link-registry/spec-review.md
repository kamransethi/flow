- **Spec**: specs/283-special-link-registry
- **Verdict**: pass
- **Reviewer**: flow-spec-reviewer (session Location)
- **Model**: openrouter/~z-ai/glm-flash-latest

Re-review at Head `b7184eeb`. All six findings from `e37ef7dd` are resolved: (1) `EMPTY_ICON`/export drift now out-of-scope in spec.md:85, plan.md:41, matching decision.md:29; (2) FR-002 (spec.md:54) and plan.md:21 give the generator single-writer ownership of `package.nls.json` displayName keys, stale/orphan keys fail — verified the generator already has an `applyNls` pass (scripts/lib/diagramRegistry.js:635); (3) AC-002 (spec.md:72) pins deterministic `customEditors` order (`flow.editor` first, non-diagram in registry order, diagram existing order); (4) AC-004 (spec.md:74) states the exact rule `fileExtension ∪ fileExtensions == row extensions`, no allowlist; (5) AC-005 (spec.md:75) scopes the stale `[label](path)` assertion to the ofk/drawing/bpmn/dmn/form entries; (6) AC-001 (spec.md:71) is fixture-based, never mutating the real `package.json`.

Verified against code: 10 diagram rows in `diagramFormats.json` (mermaid/ofk/excalidraw/bpmn/dmn/form/drawio/d2/dot/ofk-canvas) with `linkedFormat` giving renderer ids mermaid/ofk/drawing/bpmn/dmn/form/drawio/d2/dot/openflow — exactly the 14 ids the webview registers today (`documentRenderer.ts:137-139` adds office/pdf/html/openflow; `cliDiagramRenderer.ts:146` per CLI format), so AC-004 exact parity is achievable with no allowlist. Hand-maintained map exists at graphFileTypes.ts:128; spreadsheet fence hardcoded at LinkedContentNode.ts:1098; stale samples confirmed (syntaxRegistry.ts:307,365,379,392) and the stale `ContentRenderer` comment is `externalLinkMarkdown` "[name](path) link form" (contentRenderers/types.ts:116-117). ADR 0043 is the correct next number (highest existing 0042). All npm commands named in AC-007 exist in package.json. <!-- lint-docs-ignore -->

Findings:
- **Low** — spec.md:55 / plan.md:11 attribute PDF `#page` and image special-path behavior to `linkNavigation.ts`; that logic actually lives in `src/shared/pdfLink.ts` and `src/editor/pdf/pdfPanels.ts` (linkNavigation only imports `openPdfInTab`, linkNavigation.ts:16). Preservation intent is clear and AC-003 tests still cover routing; reword or leave.
- **Info** — plan.md:20 "diagram list wins collisions fail loudly" reads garbled; intended meaning (diagram rows own their extensions; any cross-source collision fails) should be one clean clause.

Residual risk: registry-order regeneration will reorder `flow.pdf`/`flow.office` in `package.json` relative to today; acceptable per AC-002 but any order-sensitive test must be updated in T002. AC-004's jsdom import of all renderers may need browser shims — plan.md:39 already records the fallback.
