# Concept: Flow Intel + Flow Control + Flow Harness work as one process

- **Slug**: intel-ctrl-harness
- **Created**: 2027-01-01
- **Recommended option**: Option A — thin Flow-side contract + brief/gate signals

## Options

### Option A — Thin Flow-side contract and signals (recommended)

- **Sketch**: Make the relationship explicit and mechanically carried in the few places Flow already owns: (1) one harness rule (AGENTS.md + harness docs) that every session and lane brief must include the Flow Intel protocol and instruct the agent to compare `indexed_develop_sha` to `origin/develop`; (2) a small brief preamble/preflight helper that appends the protocol + current indexed SHA when Flow Control enqueues a lane (or the Flow-side lane wrapper does), and refetches/verifies the index before work starts; (3) a lifecycle-visible freshness/registry signal: an advisory check (not a blocking gate level until the nightly gate is green) surfaced by `session:start`/lifecycle and a finish-time reminder/registry update once the capability registry lands; (4) document the Flow Control ↔ Flow contract (worktrees, `flow-review`, gate, finish token, no direct commits to `develop`) so Flow Control lanes call Flow's lifecycle instead of coding in the repo root. Flow Intel stays a read-only tool; Flow Control stays external.
- **Appetite**: small (days)
- **Trade-offs**: Wins: small, reversible, no new runtime dependency for product build/tests, works with today's red gate and drifted private repos. Sacrifices: does not fully automate lane lifecycle or unify the two queues; requires discipline to keep the preamble helper in the enqueue path.
- **Rabbit holes**: deciding whether the preamble lives in flowctl (private repo) or a Flow script; the capability-registry commits are unmerged, so the `finish` hook cannot be wired until they land; Flow Intel MCP service warm-reload lag around backstop refresh.

### Option B — Unified SDLC orchestrator (Flow Control + Flow Intel as mandatory stages)

- **Sketch**: Flow Control becomes the single front door for all development from APPSERV: enqueue runs `flow-assess` (Flow Intel-backed) → `flow-build` → review → gate → finish as chained dependent lanes, injecting Flow Intel into every brief, enforcing freshness and the golden gate before finish, and emitting lane/escalation state into Flow's `harness/state/`. Flow's own `wave:next` queue either delegates to or is retired in favour of Flow Control.
- **Appetite**: large (months) and split across three repos
- **Trade-offs**: Wins: one queue, one visible process, maximum consistency across machines. Sacrifices: couples Flow's lifecycle to private-repo code and a tailnet service; requires moving/reconciling `/srv/flowctl` drift, the unported `sessions.py`, and cross-repo tests; current red golden gate and Flow Control's 41 failed lanes/43 escalations must be handled first or automation amplifies them.
- **Rabbit holes**: ownership of Flow Control code vs Flow Harness; two queue/lifecycle implementations (ADR 0038 vs flowctl state.json) fighting over the finish token; flowctl `opencode run --auto` auto-cancelling questions vs interactive `flow-assess`; cross-repo auth/push for credential-isolated lanes.

### Option C — Status quo, document the convention only

- **Sketch**: Keep the ops-doc standing rule, add a line to AGENTS.md, and leave brief authoring to whoever enqueues.
- **Appetite**: small (hours)
- **Trade-offs**: Wins: near-zero effort. Sacrifices: nothing changes in the last 3 lane prompts; stale index and red golden gate stay invisible; lane failures stay outside Flow's records; the "standing rule" stays unenforced.
- **Rabbit holes**: none, but also no measurable success metric moves.

## Recommendation

**Option A.** It matches the evidence: the missing piece is a contract and a signal, not another orchestrator. Every success metric can move within days, with no product-charge dependency and no hard gate while Flow Intel's nightly gate is red. It also lands the prerequisites (capability registry, working-directory/worktree rule, freshness visibility) that make Option B assessable later.

## Out of Scope (for the recommended option)

- Bypassing or reimplementing Flow's `feature:start`/`gate`/`feature:finish` lifecycle and lifecycle queue.
- Making the golden eval gate a blocking gate level before it is green and the registry commits are landed.
- Moving Flow Control/Flow Intel code into the Flow repo, publishing packages, or changing the MCP service topology.
- Automatically triaging the existing 43 escalations or 41 failed lanes (separate cleanup).

## Assumptions to Validate

- Flow Control's enqueue path can compose the lane prompt with a preamble (current `cmd_enqueue` reads `--prompt-file` verbatim; a wrapper or an added field is needed).
- The Flow Intel MCP server's `indexed_develop_sha` is trustworthy after backstop refresh (warm-load lag observed once this session).
- The owner accepts advisory (non-blocking) freshness/golden signal first, and keeps Flow Control external.
- The capability-registry commits (`36c0ff20`/`e71cd7a5`) land on `develop` before finish-time registry hooks are wired.
