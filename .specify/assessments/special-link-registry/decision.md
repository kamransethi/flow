# Decision: Unified special-link / linked-content format registry

- **Slug**: special-link-registry
- **Decided**: 2027-01-02
- **Verdict**: go
- **Artifacts reviewed**: intake.md? yes | research.md? yes | problem.md? yes | concept.md? yes

## Scorecard

| Criterion | Rating | Justification |
|-----------|--------|---------------|
| Problem validity | strong | Multiple hand-maintained format lists exist and drift is already demonstrable (`syntaxRegistry` standalone-link claims contradict parser/tests; package/graph/editor lists duplicated). Maintainer-facing, not a user outage. |
| Evidence strength | adequate | Direct repo evidence with file:line citations from current code; no user reports or measured maintenance-time baseline. |
| Value vs. inaction | adequate | A narrow registry + parity check removes recurring registration drift and fixes stale guidance at days-scale cost; no urgent bug, so value is steady-state maintainability. |
| Feasibility / appetite | strong | Reuses the proven diagram registry generator/lint pattern and existing test layers; no new dependency or runtime change; fits one small–medium spec. |
| Strategic fit | strong | Aligns with ADR 0021's single-source registry and Flow's whole-change/parity-test conventions; keeps host/webview runtime boundaries. |
| Risk posture | adequate | Main risks (second source of truth, JSON/code split, package.json ordering, scope creep) are identified and mitigated by referencing diagram rows, keeping handlers in code and limiting scope to file-backed linked-content formats. |

## Verdict & Rationale

**Go** for **Option A — scoped linked-content format registry with parity checks**, not a universal special-link registry. The code confirms the agent's core observation (no single declaration) and shows a concrete, narrow win: the 10 diagram rows already have a generator, while the 4 non-diagram linked-content formats and their open/edit extensions live in hand-maintained lists that can drift. A small registry that references diagram rows, adds the non-diagram metadata and enforces parity across renderer registry, package custom editors, graph view types and syntax docs addresses the real pain without duplicating engines or swallowing wikilinks/URLs/linkGuardian.

## If go — Handoff to `/speckit-specify`

- **Problem**: Linked-content format metadata and wiring are split across hand-maintained registries/lists (diagram registry, content renderers/import list, package custom editors, graph view types, syntax docs, link routing), causing drift and a known stale standalone-link guidance.
- **Chosen approach**: Option A — keep `diagramFormats.json` as the diagram source; add a scoped declarative linked-content registry (new shared JSON referencing diagram ids, or a second top-level section in the diagram registry) covering diagram rows + non-diagram spreadsheet/office/pdf/html; generate/check a combined shared module; add parity/generator lint for renderer registration, custom editors, graph view types and syntax entries; fix `syntaxRegistry` standalone-link guidance. Runtime renderers and host handlers stay code.
- **In scope / out of scope**:
  - In scope: declarative rows for non-diagram linked-content formats, diagram-row referencing/projection, generated shared TS + generator/check script, parity assertions, package.json/graph/syntax drift checks or generation (including NLS display names for generated custom editors), stale syntax-guidance correction (`syntaxRegistry`, `ContentRenderer` comment, regenerated skills), the hardcoded spreadsheet table-fence fix, tests/docs and ADR update if the registry pattern changes.
  - Out of scope: all-link-kinds reconciliation (wikilinks, Markdown note links, images, URL schemes, frontmatter hints), renderer/host handler code in JSON, link integrity/rename rules, new formats, UI changes, speculative capability fields, replacing the diagram engine generator, and unrelated pre-existing drift recorded as follow-up notes (divergent image-extension lists across graph/link navigation, `.openflow.json` indexer suffix, default-filename index mismatch, `EMPTY_ICON` map and export-format special cases) unless touched directly.
- **Success metrics**: one row declares a format's identity/extensions/host-open mapping; lint fails when renderer registry, custom editors, graph view types or syntax entries drift; existing format behavior/tests stay green; `syntaxRegistry` matches parser behavior; adding a linked-content format touches fewer hand-maintained files.
- **Carried-forward open questions**: (1) file-backed linked-content scope confirmation; (2) new `linkedContentFormats.json` referencing diagram ids vs second section inside `diagramFormats.json`; (3) generate non-diagram `package.json` custom editors vs parity-check only; (4) keep `ContentRenderer` metadata in code with parity checks vs derive from registry; (5) fix stale `[label](path)` docs (recommended) vs restore parser support.
