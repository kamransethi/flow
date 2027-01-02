# Feature Specification: intel-ctrl-harness

**Spec**: `285-intel-ctrl-harness`
**Mockup**: `(manual)`
**Created**: 2027-01-02
**Status**: Implemented (2027-01-02)
**Workflow**: spec-kit
**Surfaces**: none (internal, harness guidance, helper script and docs only; no product UI)
**Default state**: Advisory only, on by default with no feature flag: `npm run session:start` prints a Flow Intel freshness line and `npm run lane:brief` emits the protocol preamble; neither blocks the gate or finish.
**Visual evidence**: none (no UI, harness-only change)
**Distinct from**: `specs/279-review-harness` by carrying the Flow Intel protocol/freshness and Flow Control lane contract into sessions and briefs instead of changing review enforcement; distinct from `specs/263-merge-queue` by leaving queues and merge flow untouched.

## Sections

- Understanding
- Approaches considered
- Problem
- User scenarios
- Requirements
- Clarifications
- Acceptance criteria
- Out of scope
- Testing
- Files

## Understanding

- **Goal**: make Flow Intel and Flow Control part of Flow's development process with the smallest Flow-side contract — every session and lane brief carries the Flow Intel query-first protocol and an advisory index-freshness line, and Flow Control-launched lanes follow Flow's existing lifecycle rules.
- **Scope**: Flow repo only — a rule in `AGENTS.md` and `harness/HARNESS.md`; `npm run lane:brief` (`harness/lib/laneBrief.js`, `harness/bin/lane-brief.js`) composing briefs with the protocol, lane contract and freshness; an advisory freshness line in `session:start`; a `Flow Intel and Flow Control lane contract` section in `harness/docs/WORKFLOW.md` with section index and `harness/README.md` map entry; harness Jest tests.
- **Assumptions / exclusions**: Flow Intel health is read from `/health` with a short best-effort timeout and is advisory only (never blocks gate/finish); the Flow Intel MCP endpoint stays `http://100.66.153.127:8766` with `FLOWINTEL_HEALTH_URL` override; registry, finish-time hook, golden-gate fix, `/srv/flowctl` and `flow-ops-private` edits are out of scope; `wave:next`/Flow Control queue unification is out of scope.
- **Confirmed paraphrase**: owner approved Option A from `.specify/assessments/intel-ctrl-harness/` on 2027-01-02, then answered: Flow-repo-only edits with ops wiring as a follow-up, and defer capability-registry landing in favour of advisory signals only; plan approved the same day.
- **Assessment**: `.specify/assessments/intel-ctrl-harness/` (intake, research, problem, concept, decision).

## Approaches considered

- **Option 1**: docs/convention only (add the Flow Intel rule to `AGENTS.md`). Rejected: the rule already exists in a private ops doc and is not executed; nothing in briefs or session start changes.
- **Option 2**: unified SDLC orchestrator — make Flow Control the front door and Flow Intel mandatory at assess/gate/finish. Rejected: couples Flow to private-repo code and a tailnet service, overlaps spec 280's pending merge train, and the golden gate is currently red (`capabilities-tools 0.75 < 1.0`).
- **Chosen**: thin Flow-side contract (Option A): protocol/freshness rule, `lane:brief` preamble helper, advisory `session:start` freshness line, and the documented Flow Control lane contract. Reversible, no product dependency, lands prerequisites for a later orchestrator.

## Problem

Flow's harness, Flow Intel and Flow Control share no contract. The standing rule "Lane briefs carry the same rule" exists only in `/srv/dev/workspaces/flow-ops-private/docs/flowintel-operations.md`; recent Flow Control lane prompts (`/srv/flowctl/lanes/*/prompt.txt`) carry no Flow Intel protocol, `flowctl.py` has no Flow Intel reference, and `AGENTS.md`/`harness/` never mention Flow Intel or Flow Control. Agents re-search the repo, can claim a feature exists or is missing without the CRAG guard, and cannot see whether the index matches `origin/develop`.

## User scenarios

- As a Flow coding agent, I query the `flowintel` MCP server first, follow `found`/`weak`/`not_found`, cite path/spec/commit, and treat a stale index as unconfirmed.
- As the owner enqueueing a Flow Control lane, I run `npm run lane:brief -- brief.md` so the prompt carries the protocol, the lane contract and the current indexed SHA without rewriting boilerplate.
- As the owner starting a session, I see one advisory line saying whether Flow Intel's index matches `origin/develop`, and an unreachable Flow Intel never blocks the session.
- As a Flow Control lane agent, I start from a Flow feature worktree and follow Flow's spec/review/gate/finish/handoff lifecycle.

## Requirements

- **FR-001**: `AGENTS.md` and `harness/HARNESS.md` name the Flow Intel query-first rule (MCP tools `search_capabilities`/`search_docs`/`search_code`; obey `found`/`weak`/`not_found`; cite path/spec/indexed SHA; compare `indexed_develop_sha` to `origin/develop`; `not_found` abstains and records a doc/registry gap) and route Flow Control lane briefs through `npm run lane:brief`.
- **FR-002**: Provide `npm run lane:brief -- <brief-file> [--out <file>]` (`harness/lib/laneBrief.js` + `harness/bin/lane-brief.js`): output a preamble with the Flow Intel protocol, the Flow Control lane contract and an advisory freshness line (fresh / stale / unknown) followed by the brief text; read health from Flow Intel `/health` with a short timeout, `FLOWINTEL_HEALTH_URL` override, and never fail because Flow Intel is unreachable.
- **FR-003**: `npm run session:start` prints one advisory Flow Intel freshness line (indexed SHA matches or differs from `origin/develop`, or status unknown) computed best-effort with a short timeout; it never blocks or fails the session and is omitted when no status was provided.
- **FR-004**: `harness/docs/WORKFLOW.md` has a `Flow Intel and Flow Control lane contract` section (listed in its section index) stating Flow Control lanes start in a Flow feature worktree via `npm run feature:start`, compose prompts with `npm run lane:brief`, follow spec/review/gate/finish/handoff/feedback rules, and record unresolved escalations in the handoff; `harness/README.md` maps `lane-brief`.
- **FR-005**: Harness Jest tests cover the lane-brief helpers/CLI (fresh, stale, unreachable), the `session:start` freshness line, and the rule/contract docs; `npm run test:harness` passes.

## Clarifications

- Advisory only: the Flow Intel freshness line and golden-gate state never block `gate` or `feature:finish`.
- Flow Intel freshness uses `/health` (`indexed_develop_sha`); origin SHA comes from local `origin/develop` when available.
- The capability-registry landing, finish-time registry hook and `/srv/flowctl` enqueue wiring are follow-up work outside this spec.

## Acceptance criteria

- **AC-001** (FR-001): `harness/tests/factorySkills.test.ts` asserts AGENTS.md and `harness/HARNESS.md` contain the Flow Intel protocol, freshness rule and `lane:brief` route.
- **AC-002** (FR-002): `harness/tests/laneBrief.test.ts` proves the preamble includes protocol and lane contract, distinguishes fresh/stale/unknown freshness, reads `/health` through an injected fetch, and the CLI emits preamble + brief with exit 0 when health is unreachable.
- **AC-003** (FR-003): `harness/tests/sessionStart.test.ts` proves the fresh, stale and unknown advisory lines and their absence when no status is passed; `session:start` still prints state when Flow Intel is unreachable.
- **AC-004** (FR-004): `harness/tests/laneBrief.test.ts` asserts the WORKFLOW section text and `harness/README.md` script entry; `npm run lint:docs` resolves every path/script named.
- **AC-005** (FR-005): `npm run test:harness`, `npm run lint:docs`, `npm run lint:specs`, `npm run check:review-model` pass; the change carries a valid `review.md` and `npm run gate` is green on committed HEAD.

## Out of scope

- Editing `/srv/flowctl`, `flow-ops-private` or Flow Intel repos; wiring Flow Control enqueue automatically.
- Landing the capability-registry commits (`36c0ff20`/`e71cd7a5`), the finish-time registry hook, or fixing the nightly golden gate.
- Making Flow Intel checks blocking in `gate` or `feature:finish`.
- Unifying `wave:next` with the Flow Control queue, or triaging existing Flow Control escalations/lanes.

## Testing

- Layer: `harness/docs/TESTING.md § Which layer verifies your change?` — harness Jest tests plus the gate.
- Proof: `npm run test:harness`, `npm run lint:docs`, `npm run lint:specs`, `npm run check:review-model`, `npm run gate`.
- AC-001: `harness/tests/factorySkills.test.ts`.
- AC-002/AC-004: `harness/tests/laneBrief.test.ts`.
- AC-003: `harness/tests/sessionStart.test.ts`.
- AC-005: commands above plus `specs/285-intel-ctrl-harness/review.md` <!-- lint-docs-ignore -->.

## Files

| File                                                                               | Role                                                 |
| ---------------------------------------------------------------------------------- | ---------------------------------------------------- |
| `AGENTS.md`, `harness/HARNESS.md`                                                  | Flow Intel/Flow Control rule and lifecycle note           |
| `harness/lib/laneBrief.js`, `harness/bin/lane-brief.js`                            | Protocol/lane-contract preamble and freshness helper |
| `harness/bin/session-start.js`, `harness/lib/sessionState.js`                      | Advisory Flow Intel freshness line                    |
| `harness/docs/WORKFLOW.md`, `harness/README.md`                                    | Lane contract section, section index and map entry   |
| `package.json`                                                                     | `lane:brief` script                                  |
| `harness/tests/laneBrief.test.ts`, `factorySkills.test.ts`, `sessionStart.test.ts` | Focused harness tests                                |
| `.specify/assessments/intel-ctrl-harness/`                                         | Pre-spec assessment record                           |
| `specs/285-intel-ctrl-harness/*`                                                   | Spec, plan, tasks, checklist, review artifact        |
