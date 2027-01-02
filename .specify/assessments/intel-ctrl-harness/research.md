# Idea Research: Flow Intel + Flow Control + Flow Harness integration

- **Slug**: intel-ctrl-harness
- **Created**: 2027-01-01
- **Evidence confidence (overall)**: high for current state; medium for value/effort

## Users & Demand

- Flow's own harness asserts fact-checking before answering/planning (`AGENTS.md § STOP` item 2) and the owner has repeatedly relied on Flow Intel queries in landed specs and handoffs (e.g. `specs/269-roadmap`, `specs/270-roadmap-documentation-debt`, `harness/state/handoffs/2026-12-30-roadmap*.md`) — [source: repo files] (confidence: high).
- The operational doc states a standing rule: "Before claiming a Flow feature is missing ... query Flow Intel first and cite path/spec/indexed SHA ... Lane briefs carry the same rule; OpenCode MCP entry name is `flowintel`" — [source: `/srv/dev/workspaces/flow-ops-private/docs/flowintel-operations.md`] (confidence: high).
- Contradiction in practice: recent lane prompts under `/srv/flowctl/lanes/*/prompt.txt` (e.g. `56a43921ea62`, `b17796a173f8`, `54b6732b8039`) carry no Flow Intel protocol; `flowctl.py` contains no `flowintel` reference (`grep` empty); `AGENTS.md` and `harness/` contain no Flow Intel/Flow Control rules (only handoff prose mentions) — [source: repo/ops files] (confidence: high).

## Prior Art

- Flow Harness lifecycle: `session:start` → `flow-assess`/`flow-build` → `spec:new` → `feature:start` → test-first → `flow-review` → `gate` (stamps clean HEAD) → `feature:finish` (repo-wide FIFO lifecycle queue, ADR 0038) → handoff — [source: `harness/HARNESS.md § The software factory`/`§ The lifecycle`, `harness/README.md`] (confidence: high).
- Flow's unattended runner: `harness/lib/waveRunner.js` creates a feature worktree from develop and launches detached `opencode run`; `wave:next`/`wave:finish` chain manifest entries; `harness/config/waves.json`; `.opencode/agents/flow-wave.md` pins `opencode-go/deepseek-v4.1-flash` and denies force-push/`feature:finish` — [source: `harness/lib/waveRunner.js`, `harness/README.md`, `.opencode/agents/flow-wave.md`] (confidence: high).
- Flow Control: separate `/srv/flowctl` supervisor (`flowctl.service`) with durable queue, per-machine capacity 1, global finish token, `--after` deps, watchdog, `hung-after-final`, session registry, question auto-answer/escalation, plugin events, wake SSE/jsonl; launches `opencode run --auto --session ses_flowctl<lane>` with default `workdir` = machine repo root (`/srv/dev/workspaces/Flow`), not a feature worktree; `--prompt-file` is read verbatim; 93 lanes recorded (50 done, 41 failed, 2 cancelled), queue currently 0 running / 0 queued, 43 escalations in state — [source: `/srv/flowctl/README.md`, `/srv/flowctl/flowctl.py`, `/srv/flowctl/state/state.json`] (confidence: high).
- Flow Intel: public engine repo `/srv/dev/workspaces/flowintel` (alpha, unpublished; CRAG verdict protocol in `README.md` and MCP `instructions`); private deployment `/srv/dev/workspaces/flow-ops-private`: 51 golden + 9 negative questions, registry-driven boost (114 entries), dedicated `index-repo/` clean develop clone, `flowintel-mcp.service` at `http://100.66.153.127:8766/mcp` configured in OpenCode on all three machines, 5-min backstop + nightly eval gate — [source: `flowintel/README.md`, `flow-ops-private/README.md`, `flowintel.json`, `docs/flowintel-operations.md`] (confidence: high).
- Flow `develop` currently has no capability registry and no registry lint/finish hook: `harness/config/capability-registry.json` absent; commits `36c0ff20` and `e71cd7a5` (schema, registry, finish-time update, tests) exist only off-develop per `specs/280-pending-merge-train/plan.md` — [source: `git show --stat`, `specs/280-pending-merge-train/plan.md`] (confidence: high).

## Market & Context

- Existing external deps in the same space: `flowctl` lives in `flow-ops-private` while deployed to `/srv/flowctl`; spec 280 records live-vs-repo drift and Flow Intel's registry living in a private snapshot — [source: `specs/280-pending-merge-train/plan.md`, `flow-ops-private/README.md`] (confidence: high).
- Cost of doing nothing: agents keep re-grepping the repo and can claim a feature missing/absent without the index; lanes never inherit the guard protocol; registry can drift from `develop`; the "lane briefs carry the same rule" claim remains false; flowctl lane failures (41/93) and escalations (43) remain outside Flow's record system — [source: observations above] (confidence: medium).

## Data & Constraints

- Freshness today: Flow Intel index current `4e160843e2d1-20270102T022311Z`, HEAD == `origin/develop` `4e160843e2d130b30aa840a69dc0a24f63729b45`; earlier MCP response in this session reported indexed SHA `b6e9382b` (service warm-load lag across backstop refreshes) — [source: `./bin/flowintel status`, `index-repo` git rev-parse, live MCP response] (confidence: high).
- Golden eval gate is currently red: nightly 2027-01-01 failed with `capabilities-tools 0.75 < 1.0` (`tools-2` "What does flow doctor check..." missed), top-3 0.9412 at indexed SHA `757512988...`; `flowintel-nightly.service` failed, backstop active — [source: `reports/gate-nightly.json`, `journalctl -u flowintel-nightly`] (confidence: high).
- Query cost: warm MCP search ~0.4–1.5 s (CRAG retry ~1.7 s), local models only, read-only server, secrets excluded by tracked-file allowlist — [source: `reports/crag_eval.md`, `flow-ops-private/README.md`] (confidence: high).
- Flow gate tiers and no-CI rule are authoritative: `harness/config/validation.json`, ADR 0029/0030; any new gate level affects all finishes — [source: `harness/config/validation.json`, `AGENTS.md § Gate`] (confidence: high).
- Private/control-plane state is currently unsettled: `flow-ops-private` on `flow-knowledge-index` ahead 1 with dirty `reports/gate-nightly.json` and untracked `verdict_flow.md`; `flowintel` `main` ahead 1 (`755f9ef`); `origin/develop` == local `develop` `4e160843` with 4 known dirty `spec-review.md` files recorded in spec 280 — [source: git status of the three repos, `specs/280-pending-merge-train/spec.md`] (confidence: high).

## Evidence Against the Idea

- Coupling Flow's gate/finish to an external tailnet HTTP MCP service or a private queue creates a new single point of failure and widens drift; Flow has no CI and its harness is self-contained by design — [source: `harness/HARNESS.md`, flowctl drift in spec 280] (confidence: medium).
- Making the golden eval gate a hard finish check today would block every finish while `tools-2`/`capabilities-tools` is red — [source: `reports/gate-nightly.json`] (confidence: high).
- Flow Control lanes run `opencode run --auto` in the repo root by default and auto-cancel questions; offloading the whole SDLC to flowctl risks bypassing Flow's worktree/feature lifecycle rules unless Flow Control is taught to call `feature:start`/`feature:finish` — [source: `/srv/flowctl/README.md`, `flowctl.py` `build_argv`/`workdir`] (confidence: high).
- Flow Intel is alpha with one remaining `features` miss in its own golden set and a failing nightly; building process-critical automation on a red retrieval gate is premature — [source: `flowintel/README.md`, `reports/gate-nightly.json`] (confidence: medium).

## Gaps & Open Questions

- [NEEDS CLARIFICATION: advisory vs blocking Flow Intel checks in briefs/gates?]
- [NEEDS CLARIFICATION: ownership home for the bridge — Flow Harness docs/lint vs private ops repo?]
- [NEEDS CLARIFICATION: keep `wave:next`/lifecycle queue alongside Flow Control, or retire one?]
- [NEEDS CLARIFICATION: is the capability registry (commits `36c0ff20`/`e71cd7a5`) landed first as a prerequisite?]
- [NEEDS CLARIFICATION: what is the desired flowctl lane lifecycle inside Flow (worktree, review, gate, finish token sharing)?]

## Sources

- Flow repo paths: `AGENTS.md`, `harness/HARNESS.md`, `harness/README.md`, `harness/config/validation.json`, `harness/lib/waveRunner.js`, `harness/lib/lifecycleQueue.js`, `harness/bin/agent-cost.js`, `.opencode/agents/flow-wave.md`, `specs/280-pending-merge-train/{spec,plan}.md`, `harness/state/handoffs/2026-12-30-roadmap*.md`
- `/srv/flowctl/{README.md,flowctl.py,machines.json,state/state.json,lanes/*/prompt.txt}`
- `/srv/dev/workspaces/flow-ops-private/{README.md,flowintel.json,docs/flowintel-operations.md,reports/gate-nightly.json,reports/crag_eval.md}`
- `/srv/dev/workspaces/flowintel/README.md`
- `git status` / `git log` / `git rev-parse` in Flow, flow-ops-private and flowintel; `systemctl` timers/units on APPSERV
- No URLs were fetched; all sources are local repository/state reads.
