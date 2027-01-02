---
id: "0043"
title: "Linked-content format registry"
status: active
date: 2027-01-02
amends: ["0021"]
---

# ADR 0043 — Linked-content format registry

## Rule

Every file-backed linked-content format is declared once and projected into one generated registry consumed by host contributions, graph routing and renderer parity checks.

- **One combined registry.** `src/shared/linkedContentFormats.json` holds the non-diagram rows (`id`, `label`, `extensions`, `fileEditor`, `editorDisplayName`). Diagram rows stay in `src/shared/diagramFormats.json` and are projected by reference as `card.linkedFormat ?? id` with `diagramFormatId`. Engine, modeler and CLI fields are never duplicated.
- **One writer.** `npm run generate:diagram-registry` validates both sources (unique ids and extensions across them, no diagram row duplicated, valid `flow.*` editors) and writes `src/shared/linkedContentRegistry.generated.ts`, `package.json` linked-content custom editors, activation events and `workbench.editorAssociations`, and `package.nls.json` `customEditor.<viewType>.displayName` labels. Custom-editor order is `flow.editor`, non-diagram rows in registry order, then diagram entries; unrelated contributions stay.
- **One consumer projection.** `src/core/graph/graphFileTypes.ts` takes extension-to-editor mappings from the generated projection (notes keep `flow.editor`); `src/shared/linkedContentFormats.ts` provides pure lookups.
- **One registration point and exact parity.** All renderers register through `src/webview/extensions/contentRenderers/registerAll.ts`; `src/__tests__/architecture/linkedContentRegistryParity.test.ts` asserts registered format ids and extension sets exactly equal the generated rows, with no allowlist. Renderer functions, labels and behaviour flags stay in code.
- **Truthful syntax guidance.** Standalone file links serialize and parse as image syntax `![label](path)`; `[label](path)` remains a plain Markdown link. `SYNTAX_FEATURES` and generated skills state this for file-backed diagram formats.
- **Amends ADR 0021.** Diagram engine, modeler and CLI ownership stays there; this ADR extends the same registry pattern to non-diagram linked-content formats and makes the generator the single writer for their host contributions.

## Enforcement

- `npm run lint:diagram-registry` (`scripts/generate-diagram-registry.js --check`, part of `lint:all`) fails on invalid registry rows, stale generated output, stale `package.json` contributions, stale `package.nls.json` labels and orphan custom-editor labels.
- `src/__tests__/shared/linkedContentRegistry.test.ts` covers validation failures, projection, lookup helpers and the fixture-based add-a-row generator journey.
- `src/__tests__/architecture/linkedContentRegistryParity.test.ts` covers exact renderer id/extension parity, image-syntax parsing and table-node fence serialization.
- `src/__tests__/features/flow/graphFileTypes.test.ts`, `src/__tests__/editor/linkNavigation.test.ts`, `src/__tests__/services/markdownSyntax/syntaxRegistry.test.ts` and `src/__tests__/services/markdownSyntax/flowMarkdownSkill.test.ts` cover routing and syntax guidance.

## Why

Non-diagram linked-content formats were hand-listed across renderer modules, `package.json`, `package.nls.json`, graph view types and syntax guidance, so adding or changing a format meant updating several unrelated files and drift shipped silently. The diagram registry already proved one declaration plus a generator works; projecting diagram rows into the same linked-content view removes the remaining hand-maintained lists without copying diagram engine data.

## Consequences

- Adding a non-diagram linked-content format is one `linkedContentFormats.json` row plus renderer code and `npm run generate:diagram-registry`; half-wired rows fail parity tests or the generator check.
- A new extension variant must be declared in the registry row, because renderer extension sets are checked for exact equality with no allowlist.
- The generator now owns non-diagram custom-editor contributions, activation events, editor associations and display-name labels; changing them by hand fails the check.

## Alternatives rejected

- Parity tests only, with no registry: leaves format identity and extensions declared in several places with nothing to build on.
- A universal special-link registry for wikilinks, notes, images, URLs and frontmatter hints: large cross-process rewrite with fields that have no consumer today.
- A runtime plugin loader for content renderers: VS Code contributions and webview bundles are build-time artifacts, and loading third-party renderer code adds a security and distribution boundary beyond this pattern.
