# Review: intel-ctrl-harness

- **Base**: 395ddb79933bc0b074f0327c9f959dc5bb4cb7b0
- **Head**: f9d975ef40657fb47a7a44a4f85ad0bdb3a407f2
- **Reviewer**: flow-reviewer
- **Model**: openrouter/~z-ai/glm-flash-latest
- **Verdict**: pass

## Scope and files inspected

Diff `395ddb79..f9d975ef` (22 files, +907/−12): `harness/lib/laneBrief.js` (new),
`harness/bin/lane-brief.js` (new), `harness/bin/session-start.js`,
`harness/lib/sessionState.js`, tests (`laneBrief`, `sessionStart`,
`factorySkills`), `package.json` (`lane:brief`), docs (`AGENTS.md`,
`HARNESS.md`, `README.md`, `WORKFLOW.md`), spec artifacts and assessment.
Connected files inspected: `harness/lib/worktreeCleanup.js` (`git` helper,
throws on failure — `originSha()` catch is valid), `harness/lib/sessionState.js`,
`harness/bin/session-start.js` full flow. Base SHA confirmed as the real
merge-base; Head is the branch tip.

## Findings

- **[low] harness/tests/sessionStart.test.ts:395-400, 445-450, 485-490** — three
  `spawnSync` runs of `session-start.js` do not set `FLOWINTEL_HEALTH_URL`, so on
  the owner's machine they hit the real tailnet `/health` and elsewhere attempt a
  connection for up to 800 ms each. Outcomes stay correct either way (the temp
  repos have no `origin/develop`, so the line is `unknown` regardless, and the
  `Flow Intel: index status unknown` assertion holds). Resolution: add the
  `FLOWINTEL_HEALTH_URL: "http://127.0.0.1:1/health"` override to those tests'
  env (only the test at line 363 has it). Not blocking; hermeticity/latency only.
- **[low] harness/lib/laneBrief.js:69-72, 105-110** — `indexed_develop_sha` is
  accepted as any non-empty string and interpolated raw into the session-start
  line and lane brief, which flow into agent context; a misconfigured or
  malicious endpoint could inject multi-line text. Bounded to advisory output
  from an owner-controlled tailnet endpoint, so Low. Resolution: normalize the
  value (trim, cap length, or require `/^[0-9a-f]{7,64}$/i`) before embedding.
  Related nit: a `health` object with an empty sha renders the "health
  unreachable" wording; unreachable in practice since `fetchFlowintelHealth`
  already maps that to `null`.
- **[info] harness/lib/laneBrief.js:8 vs specs/285-intel-ctrl-harness/plan.md:17,32** —
  plan says timeout 1000 ms / "~1 s"; code uses 800 ms. Harmless; align one side
  or leave with a note.
- **[info] harness/lib/laneBrief.js:23-26** — SHA comparison is case-sensitive;
  an uppercase `indexed_develop_sha` would read as stale. `git rev-parse` is
  lowercase so unlikely; normalize case with the sha validation above if desired.
- **Owner-dispositioned**: default `http://100.66.153.127:8766/health` baked in
  (spec-review.md low #1) — confirmed by owner as the known tailnet endpoint with
  `FLOWINTEL_HEALTH_URL` override; keep.

## Checks

- **Correctness/edge cases**: fresh/stale/unknown classification covers missing
  origin (`git rev-parse --verify` throws → caught → `unknown` wording), missing
  health, non-200, invalid JSON, missing/wrong-shape payload. Timeout via
  `AbortController` with `clearTimeout` in `finally`; abort also fails a slow
  body (`res.json()` rejects → caught). No `fetch` (old Node) → graceful `null`.
- **Never-fails contract**: `context()` wraps the fetch in try/catch;
  `main()` catches everything and still prints state; `fetchFlowintelHealth`
  catches all; `flowintelStatus: null` omits the line (FR-003 verified by test).
- **Callers**: `session-start.js` is a bin only (no other requires);
  `sessionState.js` export reformat is behaviour-neutral; `lane:brief` only used
  via npm script; hoisting `syncState(worktree)` preserves order.
- **CLI contract**: usage/read errors exit 2 with stderr; unreachable health
  exits 0 with preamble+brief; `--out` writes and stdout stays empty (both
  tested — this resolves spec-review.md low #2).
- **Stale tests**: none found — no test asserted the old sync top-level
  `context()` behaviour; all spawn-based session-start tests pass with the new
  async flow; factorySkills assertions are additive.
- **Unnecessary complexity**: none — one shared helper reused by both bins,
  mirroring the existing `reviewerModelStatus` pattern.
- **Tests run (focused evidence supplied by parent, consistent with code)**:
  42 passed on the three touched test files, `npm run test:harness` 569 passed,
  `lint:docs`, `lint:specs`, `lint:arch`, `check:review-model` OK.

## Residual risk

- Freshness depends on a tailnet-only service; offline machines always see
  `unknown` after ≤800 ms (advisory, declared in spec). The sha-injection and
  test-hermeticity Lows above remain open for the owner to take or defer.

## Resolutions

- **[low] test hermeticity** (`harness/tests/sessionStart.test.ts` three spawns) — deferred: temp repos lack `origin/develop`, so the freshness line is `unknown` either way and the bounded 800 ms timeout keeps tests passing; adding the env override is optional cleanup. (Owner may take later.)
- **[low] sha normalization** (`harness/lib/laneBrief.js`) — deferred: advisory output only from the owner-controlled tailnet endpoint; normalizing format/case before embedding is a future hardening when the health contract lands in a spec.
- **[info] timeout/plan mismatch and case-sensitive SHA compare** — note only; code 800 ms is the bounded default, plan wording "~1 s" describes the cap.
- Outcome: no blocking findings; review verdict stays **pass**.
