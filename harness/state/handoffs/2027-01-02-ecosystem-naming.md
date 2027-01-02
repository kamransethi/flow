# 2027-01-02 — ecosystem-naming

Renamed the ecosystem consistently to **Flow Control**, **Flow Intel** and **Flow Harness** in the Flow repo (spec 286) and documented how the three systems interact; companion repos were synced in the same session.

- **Flow repo**: display names in `AGENTS.md`, `harness/HARNESS.md` (title, sections, three-system interaction), `harness/README.md`, `WORKFLOW.md`, `laneBrief.js` strings (`Flow Intel`, `Flow Control`, `FLOW INTEL WARNING`), tests, specs/assessments/handoffs, ADR 0019/0027 titles and generated ADR catalog. Technical identifiers (`flowintel`, `flowctl`, `harness/`, `FLOWINTEL_*`, service names) unchanged. `specs/286-ecosystem-naming/review.md` pass (Head `27a10e8f`).
- **Flow Intel engine**: display rename + push in `kamransethi/flowintel` `b47461a` (main pushed via HTTPS; SSH deploy key is read-only).
- **flow-ops-private**: `main` fast-forwarded to `session-map` (session handoff watcher + session map), old unrelated `flow-knowledge-index` history merged/retired, live `/srv/flowctl` synced from repo `main`, `README.md` gained the repository/naming table, deploy/verify scripts now install/verify canonical `flowctl/*` files, nightly writes untracked `logs/gate-nightly.json`; pushed `76f6ad9`; `deploy/verify-appserv.sh` reports OK.
- **Next**: Flow Intel index backstop should refresh to the new Flow `develop` SHA after this merge; old unmerged remote branches `delegation-verification` and `spec003-speculative-gates` remain on flow-ops-private (not deployed).
- **Review**: `specs/286-ecosystem-naming/review.md` pass; `specs/286-ecosystem-naming/spec-review.md` needs-changes resolved in its Resolutions section.
