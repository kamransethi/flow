# Implementation Plan: intel-ctrl-harness

**Spec**: [spec.md](spec.md)
**Created**: 2027-01-02

## Approach

- Add one shared library `harness/lib/laneBrief.js` holding the protocol/lane-contract text, freshness classification (`fresh` / `stale` / `unknown`), and a best-effort `/health` fetch with an injectable `fetchImpl` and short timeout.
- Expose it as `npm run lane:brief -- <brief-file> [--out <file>]`: prints the preamble + brief; never fails when Flow Intel is unreachable.
- Reuse the same helpers in `harness/bin/session-start.js` for one advisory line beside the existing sync/reviewer-model lines (`harness/lib/sessionState.js` `buildSessionContext` gets an optional `flowintelStatus` string; omitted when null).
- Update `AGENTS.md`, `harness/HARNESS.md`, `harness/docs/WORKFLOW.md` (new section + index link) and `harness/README.md` with the rule and the Flow Control lane contract; keep `lint:docs` path/script resolution valid.
- Tests at harness Jest layer: new `harness/tests/laneBrief.test.ts`; extend `sessionStart.test.ts` and `factorySkills.test.ts`.

## Architecture and contracts

- `harness/lib/laneBrief.js` exports `classifyFreshness({ indexedSha, originSha })`, `fetchFlowintelHealth({ url, fetchImpl, timeoutMs })`, `buildLaneBrief({ brief, health, originSha })`, `formatSessionLine({ health, originSha })` and `DEFAULT_HEALTH_URL`.
- Health source: `GET <FLOWINTEL_HEALTH_URL or http://100.66.153.127:8766/health>` returning JSON with `indexed_develop_sha`; timeout 1000 ms; any error/non-200/invalid JSON yields `null` (unknown).
- Freshness: indexed equals origin → `fresh`; differs → `stale`; either missing → `unknown`. All wording advisory; no gate/finish wiring.
- `session-start.js` becomes async to await the health fetch; `context()` stays best-effort and prints state even on failure.
- No message types, product code, storage or generated files change.

## Files and layers

- `harness/lib/laneBrief.js`, `harness/bin/lane-brief.js`, `package.json` (`lane:brief` script).
- `harness/lib/sessionState.js`, `harness/bin/session-start.js`.
- `AGENTS.md`, `harness/HARNESS.md`, `harness/docs/WORKFLOW.md`, `harness/README.md`.
- Tests: `harness/tests/laneBrief.test.ts`, `harness/tests/sessionStart.test.ts`, `harness/tests/factorySkills.test.ts`.
- Record: `specs/285-intel-ctrl-harness/*`, `.specify/assessments/intel-ctrl-harness/*`.

## Risks and out of scope

- `/health` is a tailnet-only service; offline or non-tailnet machines get an `unknown` line after ~1 s — acceptable because it is advisory and bounded.
- Flow Intel can report an old SHA around backstop refresh (warm-load lag); the stale wording tells agents to verify in the repo rather than trust the index.
- Out of scope: `/srv/flowctl`, `flow-ops-private`, capability-registry landing/finish hook, golden-gate fix, blocking gates, queue unification.
