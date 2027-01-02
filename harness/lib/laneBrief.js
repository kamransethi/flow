"use strict";
/**
 * harness/lib/laneBrief.js — Flow Intel query-first protocol, Flow Control lane
 * contract and advisory index freshness for `lane:brief` and `session:start`
 * (spec 285). Advisory only: nothing here blocks gate or finish.
 */

const DEFAULT_HEALTH_URL = "http://100.66.153.127:8766/health";
const DEFAULT_TIMEOUT_MS = 800;

const PROTOCOL = [
  "## Flow Intel — query before claiming code facts",
  "",
  "- Before planning or claiming a Flow feature exists, is missing, or how it works, query the `flowintel` MCP server (`search_capabilities`, `search_docs`, `search_code`).",
  "- Follow each response's `verdict`: `found` → answer only from `grade=relevant` hits and cite path/spec/commit; `weak` → unconfirmed, verify in code/docs; `not_found` → abstain, search the repo directly, and if found record a documentation/registry gap and add a golden question.",
  "- Never claim a feature exists or is missing from `weak`/`not_found` hits or from the index alone; an index whose `indexed_develop_sha` differs from `origin/develop` is stale.",
].join("\n");

const LANE_CONTRACT = [
  "## Flow Control lane contract",
  "",
  "- Start work in a Flow feature worktree from fresh `origin/develop` (`npm run feature:start -- <name>`); never code in the canonical checkout.",
  "- Follow Flow's lifecycle: `npm run spec:new` when a spec is needed, tests first, `flow-review` for `harness/`, `src/shared/` or `.opencode/agents/` changes, `npm run gate`, then `npm run feature:finish`; write handoff and feedback fragments before the final commit.",
  "- Record unresolved owner questions/escalations in the handoff; do not answer them yourself.",
].join("\n");

/** Compare the Flow Intel indexed SHA with origin/develop. */
function classifyFreshness({ indexedSha, originSha } = {}) {
  if (indexedSha && originSha) {
    return indexedSha === originSha ? "fresh" : "stale";
  }
  return "unknown";
}

function freshnessLine({ indexedSha, originSha } = {}) {
  const state = classifyFreshness({ indexedSha, originSha });
  if (state === "fresh") {
    return `- Index freshness: \`${indexedSha}\` matches \`origin/develop\` (fresh).`;
  }
  if (state === "stale") {
    return `- Index freshness: STALE — indexed \`${indexedSha}\` differs from \`origin/develop\` \`${originSha}\`; verify code facts in the repo or refresh the index before relying on it.`;
  }
  if (indexedSha) {
    return `- Index freshness: unknown (indexed \`${indexedSha}\`; \`origin/develop\` unavailable); verify code facts in the repo.`;
  }
  return "- Index freshness: unknown (Flow Intel health unreachable); verify code facts in the repo.";
}

/**
 * Preamble + brief text for a Flow Control lane prompt. `health` is the parsed
 * /health JSON or null when unreachable.
 */
function buildLaneBrief({ brief = "", health = null, originSha = null } = {}) {
  const indexedSha = (health && health.indexed_develop_sha) || null;
  const body = String(brief).replace(/\s+$/, "");
  return [
    PROTOCOL,
    "",
    freshnessLine({ indexedSha, originSha }),
    "",
    LANE_CONTRACT,
    "",
    "---",
    "",
    body,
    "",
  ].join("\n");
}

/** Best-effort read of Flow Intel /health; null on any failure or timeout. */
async function fetchFlowintelHealth({
  url = process.env.FLOWINTEL_HEALTH_URL || DEFAULT_HEALTH_URL,
  fetchImpl = globalThis.fetch,
  timeoutMs = DEFAULT_TIMEOUT_MS,
} = {}) {
  if (typeof fetchImpl !== "function") return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetchImpl(url, { signal: controller.signal });
    if (!res || !res.ok) return null;
    const json = await res.json();
    const sha = json && json.indexed_develop_sha;
    return typeof sha === "string" && sha ? { indexed_develop_sha: sha } : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** One advisory session-start line; never throws. */
function formatSessionLine({ health = null, originSha = null } = {}) {
  const indexedSha = (health && health.indexed_develop_sha) || null;
  const state = classifyFreshness({ indexedSha, originSha });
  if (state === "fresh") {
    return `Flow Intel: index ${indexedSha} matches origin/develop (fresh).`;
  }
  if (state === "stale") {
    return `FLOW INTEL WARNING: index ${indexedSha} differs from origin/develop ${originSha} (stale); query Flow Intel for background only and verify code facts in the repo.`;
  }
  return `Flow Intel: index status unknown (health unreachable or origin/develop unavailable); verify code facts in the repo.`;
}

module.exports = {
  DEFAULT_HEALTH_URL,
  PROTOCOL,
  LANE_CONTRACT,
  classifyFreshness,
  freshnessLine,
  buildLaneBrief,
  fetchFlowintelHealth,
  formatSessionLine,
};
