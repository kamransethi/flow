# Concept: Unified special-link / linked-content format registry

- **Slug**: special-link-registry
- **Created**: 2027-01-02
- **Recommended option**: Option A — scoped linked-content format registry with parity checks

## Options

### Option A — Scoped linked-content registry + parity/generator (recommended)

- **Sketch**: Keep `diagramFormats.json` as the engine/modeler/CLI source for the 10 diagram rows. Add a small declarative table for file-backed linked-content formats whose rows reference diagram ids and add the 4 non-diagram formats (spreadsheet, office, pdf, html). One generated shared module exposes the combined linked-content list/helpers; a generator + lint keeps it in sync with the webview renderer registry, `package.json` custom editors, graph view types, syntax entries and docs. Correct `syntaxRegistry` / `ContentRenderer` standalone-link guidance to match the actual `![alt](path)` parsing rule and remove the hardcoded spreadsheet fence/empty-icon/export special-case drift it touches. Runtime renderers/host handlers stay as code; only identity/metadata and host-open/edit mapping are declarative.
- **Appetite**: small–medium (days; one spec, no new dependency).
- **Trade-offs**: Wins a single truthful declaration for linked-content formats, mechanical parity and fixed agent docs; sacrifices some simplicity from having the diagram registry plus a linked-content projection, and requires careful generator/test design. Keeps diagram engine fields unduplicated.
- **Rabbit holes**: duplicating diagram fields; trying to generate renderer functions; generating unrelated `package.json` entries; widening scope to wikilinks/URLs/images; changing parser behavior instead of docs; pulling unrelated extension-list/indexer bugs into the same spec (record them as follow-ups unless the registry parity change directly touches them).

### Option B — Parity lint/tests only, no new registry

- **Sketch**: Keep the existing split declarations; add a lint/test that derives the format/extension sets from the renderer registry, `package.json` custom editors, graph view types and `syntaxRegistry` and fails on drift; fix the standalone-link guidance. No new JSON, no generator changes.
- **Appetite**: small (days or less).
- **Trade-offs**: Wins lowest risk and catches current/orphan drift immediately; sacrifices "one declarative source" — formats are still declared in several places and the lint only asserts consistency. Less reusable for future host-open/edit metadata and harder to add new fields without touching code and docs.
- **Rabbit holes**: statically deriving renderer metadata without importing DOM code; embracing a hand-maintained exclusion list (banned by Flow's test-contract rule); not catching non-registered renderers that were never imported.

### Option C — Full special-link registry across all link kinds

- **Sketch**: One `specialLinkFormats.json` for every link-like construct — file-backed embeds, wikilinks/embeds, Markdown note links, images, URL schemes, frontmatter hints, match priorities, link integrity/rename rules, fallback/error cards — driving parsing, routing, rendering, opening and save behavior across host and webview.
- **Appetite**: large (months; high risk).
- **Trade-offs**: Wins a conceptual single table; sacrifices safety/focus, duplicates `linkGuardian` and existing resolvers, mixes host/webview concerns in one schema and includes many speculative fields with no consumer. Likely to become a god registry and regress mature pipelines.
- **Rabbit holes**: cross-process runtime code in shared JSON, rewrite rules for links/wikilinks, URL/scheme security policy, image handling, parser ordering/priority conflicts.

## Recommendation

Choose **Option A**: it addresses the demonstrated maintainability gap and the existing doc drift with the smallest declarative surface that still delivers the owner's "similar to diagram formats" goal. It avoids a second source of truth for diagram engines and avoids the speculative breadth of Option C. Option B is a fallback if the owner wants the absolute minimum; it is worth folding its parity assertions into Option A anyway.

## Out of Scope (for the recommended option)

- New linked-content formats or new user-facing behavior/UI.
- Changing how wikilinks, Markdown note links, images or external URLs are parsed/opened (except correcting stale syntax guidance for existing file embeds).
- Moving handler/renderer functions into JSON, or replacing `diagramFormats.json`'s engine/modeler/CLI data/generator.
- Per-format link integrity/rename rules; `linkGuardian` remains cross-cutting.
- Speculative fields with no current consumer (MIME/URL schemes, frontmatter hints, priority/conflict rules, conversion targets, airgap rules, missing-file fallback, per-format Save/Apply wording).

## Assumptions to Validate

- The useful "special link" scope is file-backed linked-content formats (diagram rows + spreadsheet/office/pdf/html), not all link-like constructs.
- A parity/generator check can find all renderer registrations without adding a runtime dependency or importing DOM-heavy modules, e.g. via a shared generated/read-only manifest or a jsdom Jest check.
- `package.json` non-diagram custom editors can be generated or lint-checked safely without reordering unrelated contributions.
- Standalone `[label](path)` is stale documentation, not intended parser behavior (parser/tests currently treat it as a plain link).
