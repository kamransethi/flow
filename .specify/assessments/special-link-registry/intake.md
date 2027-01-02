# Idea Intake: Unified special-link / linked-content format registry

- **Slug**: special-link-registry
- **Created**: 2027-01-02
- **Source**: pasted text (owner message and prior agent assessment in the same session)
- **Type**: improvement

## Idea (as captured)

> We just completed a refactoring session for diagrams and drawings. Here's a similar ask and what an Agent had to say about it. Assess: [the agent said there is no single equivalent "special link" registry; special-link support is spread across the diagram registry, the content-renderer/linked-content registry, the syntax registry, link routing/open handlers and wikilinks, and proposed one declarative `specialLinkFormats.json` (or `linkedContentFormats.json`) with one row per supported link/embed kind, generated/checked like `lint:diagram-registry`.]

The owner then accepted the recommendation to assess the idea before specifying it: run the assessment first, then use the spec review agent to plan what should be done.

## Restated

There is no single declaration of Flow's supported linked-content / special-link formats; format identity, extensions, renderer/handler wiring, host editor view types, syntax guidance and link-opening rules are split across several hand-maintained registries and lists, so adding or changing a kind can drift. Assess whether a declarative registry with parity checks is worth building, and how narrow it should be.

## Origin & Context

- **Raised by**: Kamran (Flow owner), after the diagram save-treatment session (spec 281) and an agent's review of the special-link/linked-content surfaces.
- **Trigger**: The agent's assessment that special-link support is spread across at least five places and would benefit from a registry like `diagramFormats.json`.

## First-Glance Unknowns

- [NEEDS CLARIFICATION: Does "special link" mean every link-like construct (Markdown links, images, wikilinks, embeds, URL schemes) or only file-backed linked-content/embeddable formats?]
- [NEEDS CLARIFICATION: Should a new registry reference diagram rows from `diagramFormats.json`, extend that file, or merge both?]
- [NEEDS CLARIFICATION: Should package.json custom editors, graph view types and syntax entries be generated from the registry or lint-checked against it?]
- [NEEDS CLARIFICATION: Is the existing `syntaxRegistry` claim that standalone `[label](path)` links embed files intentional (parser bug) or stale documentation?]
