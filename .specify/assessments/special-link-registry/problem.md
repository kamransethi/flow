# Problem Definition: Unified special-link / linked-content format registry

- **Slug**: special-link-registry
- **Created**: 2027-01-02
- **Inputs used**: intake.md? yes | research.md? yes | user input only? no

## Problem Statement

Flow's supported file-backed linked-content formats are declared in several hand-maintained places — the diagram registry, webview content-renderer modules and import list, `package.json` custom editors, graph view-type maps, syntax/agent docs and link-opening branches — so adding or changing a format requires coordinated edits with no parity check, and the lists have already drifted. Maintainers and agents need one truthful declaration for these formats while keeping handler code in its proper host/webview layer.

## Affected Users & Stakeholders

- **Users / maintainers adding or changing an embeddable file format** — must find and update 5–7 places; a missed one causes unregistered renderers, wrong editor opening or stale agent guidance (source: research.md; no user tickets).
- **Flow owners** — decide whether the consistency benefit is worth a refactor now, while keeping changes narrow and safe.
- **Agents / docs consumers** — rely on `syntaxRegistry` and generated skill guidance that currently claims standalone `[label](path)` links work when they do not.

## Goals

- One declarative source for the identity, extensions, display/capability metadata and host-open/edit/save mapping of supported linked-content formats, with diagram formats referenced from their existing registry rather than duplicated.
- A generator/parity check that fails when a format is missing from or orphaned across renderer registry, custom-editor contributions, graph view types, syntax/agent docs or generated code.
- Remove the existing syntax-guidance drift.
- No change to runtime rendering/opening behaviour of existing formats and no new dependency.

## Non-Goals

- Replacing or absorbing `diagramFormats.json`'s engine/modeler/CLI fields or rewriting the diagram generator.
- A universal registry for all link-like constructs (external URLs/schemes, wikilinks, Markdown note links, images) or moving `linkGuardian` rename/heading logic into per-format rows.
- Speculative capability fields with no consumer (MIME/URL schemes, frontmatter hints, priority/conflict rules, conversion targets, airgap rules, missing-file fallback, per-format Save/Apply wording).
- Moving renderer functions or host providers into data files; changing user-facing UI or adding new formats.

## Success Metrics

- A new format row + renderer/editor wiring is declared once; `lint:linked-content-registry` (or extended `lint:diagram-registry`) fails if renderer registry, custom editor, graph view type, syntax entry or generated file drifts (baseline: no such check; hand-maintained lists).
- Existing linked-content formats keep passing focused and full tests; no behaviour regression (baseline: existing registry tests green).
- `syntaxRegistry` standalone-link guidance matches parser behaviour and generated skill docs (baseline: 5 syntax entries contradict parser/tests).
- Files touched for adding one linked-content format drop to the registry row plus format-specific handler code and a test (baseline: renderer file, import list, package.json, graph map, docs, possibly handlers).

## Cost of Inaction

The split lists keep drifting as formats change; agent guidance stays wrong about link syntax; adding the next format repeats a multi-file checklist with no guardrail; any future "similar ask" re-opens the same ambiguity.

## Open Questions

- [NEEDS CLARIFICATION: Is the scope file-backed linked-content formats only (recommended) or all special-link kinds?]
- [NEEDS CLARIFICATION: Should non-diagram `package.json` custom editors be generated or lint-checked?]
- [NEEDS CLARIFICATION: Should the new table live in a new `linkedContentFormats.json` referencing diagram rows or as a second section inside `diagramFormats.json`?]
- [NEEDS CLARIFICATION: Should `ContentRenderer` metadata stay in renderer code with parity checks or be derived from the registry?]
- [NEEDS CLARIFICATION: Fix the stale standalone `[label](path)` docs, or change the parser to accept it?]
