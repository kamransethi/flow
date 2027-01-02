# 2026-01-02 — intel-ctrl-harness

Added the FlowIntel query-first protocol, FlowCtrl lane contract and advisory freshness to the Flow harness (spec 283): `npm run lane:brief` composes briefs, `session:start` prints one advisory freshness line, and AGENTS/HARNESS/WORKFLOW docs carry the rule.

- **Decisions**: Flow-repo-only edits; freshness advisory only (never blocks gate/finish); capability-registry landing/finish hook deferred (spec 280); `/srv/flowctl` and `flow-ops-private` untouched.
- **Next**: wire `/srv/flowctl enqueue` to compose briefs with `lane:brief` (private ops follow-up); land capability registry then add finish-time registry hook; fix nightly golden gate (`capabilities-tools 0.75 < 1.0`).
- **Review**: `specs/283-intel-ctrl-harness/review.md` pass (Head `f9d975ef`); two optional low notes deferred in resolutions.
