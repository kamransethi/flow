/** @jest-environment node */
/**
 * Spec 283: Flow Intel protocol + Flow Control lane contract preamble and advisory
 * freshness for `lane:brief` and `session:start`.
 */
import * as fs from "fs";
import * as os from "os";
import * as path from "path";
import { spawnSync } from "child_process";
import { createRequire } from "module";

const REPO = path.resolve(__dirname, "../..");
const BIN = path.join(REPO, "harness/bin/lane-brief.js");
const read = (...parts: string[]): string =>
  fs.readFileSync(path.join(REPO, ...parts), "utf8");
const lib = createRequire(__filename)(
  path.join(REPO, "harness/lib/laneBrief.js"),
) as {
  classifyFreshness(input: { indexedSha?: string; originSha?: string }): string;
  freshnessLine(input: { indexedSha?: string; originSha?: string }): string;
  buildLaneBrief(input: {
    brief?: string;
    health?: { indexed_develop_sha?: string } | null;
    originSha?: string | null;
  }): string;
  fetchFlowintelHealth(input?: {
    url?: string;
    fetchImpl?: typeof fetch;
    timeoutMs?: number;
  }): Promise<{ indexed_develop_sha: string } | null>;
  formatSessionLine(input?: {
    health?: { indexed_develop_sha?: string } | null;
    originSha?: string | null;
  }): string;
};

const SHA = "395ddb79933bc0b074f0327c9f959dc5bb4cb7b0";
const OLD = "4e160843e2d130b30aa840a69dc0a24f63729b45";

describe("lane brief preamble (spec 285)", () => {
  it("classifies indexed vs origin freshness", () => {
    expect(lib.classifyFreshness({ indexedSha: SHA, originSha: SHA })).toBe(
      "fresh",
    );
    expect(lib.classifyFreshness({ indexedSha: OLD, originSha: SHA })).toBe(
      "stale",
    );
    expect(lib.classifyFreshness({ indexedSha: SHA })).toBe("unknown");
    expect(lib.classifyFreshness({})).toBe("unknown");
  });

  it("builds a preamble with protocol, lane contract and freshness followed by the brief", () => {
    const text = lib.buildLaneBrief({
      brief: "Fix the widget\n",
      health: { indexed_develop_sha: SHA },
      originSha: SHA,
    });
    expect(text).toContain("## Flow Intel — query before claiming code facts");
    expect(text).toContain("## Flow Control lane contract");
    expect(text).toContain("`found`");
    expect(text).toContain("`weak`");
    expect(text).toContain("`not_found`");
    expect(text).toContain("npm run feature:start");
    expect(text).toContain("npm run feature:finish");
    expect(text).toContain(`\`${SHA}\` matches \`origin/develop\` (fresh)`);
    expect(text.trimEnd().endsWith("Fix the widget")).toBe(true);
  });

  it("warns on a stale index and reports unknown when health is unreachable", () => {
    const stale = lib.buildLaneBrief({
      brief: "x",
      health: { indexed_develop_sha: OLD },
      originSha: SHA,
    });
    expect(stale).toContain("STALE");
    expect(stale).toContain(OLD);
    expect(stale).toContain(SHA);
    const unknown = lib.buildLaneBrief({ brief: "x", health: null });
    expect(unknown).toContain("Index freshness: unknown");
    expect(unknown).toContain("Flow Intel health unreachable");
  });

  it("formats one advisory session line for fresh, stale and unknown", () => {
    expect(
      lib.formatSessionLine({
        health: { indexed_develop_sha: SHA },
        originSha: SHA,
      }),
    ).toContain("matches origin/develop (fresh)");
    expect(
      lib.formatSessionLine({
        health: { indexed_develop_sha: OLD },
        originSha: SHA,
      }),
    ).toMatch(/^FLOW INTEL WARNING: .*stale/);
    expect(lib.formatSessionLine({ health: null })).toContain(
      "index status unknown",
    );
  });

  it("reads /health through an injectable fetch and returns null on failures", async () => {
    const ok = await lib.fetchFlowintelHealth({
      url: "http://example.test/health",
      fetchImpl: (async () => ({
        ok: true,
        json: async () => ({ indexed_develop_sha: SHA }),
      })) as unknown as typeof fetch,
    });
    expect(ok).toEqual({ indexed_develop_sha: SHA });

    const rejects = await lib.fetchFlowintelHealth({
      url: "http://example.test/health",
      fetchImpl: (async () => {
        throw new Error("offline");
      }) as unknown as typeof fetch,
    });
    expect(rejects).toBeNull();

    const notOk = await lib.fetchFlowintelHealth({
      url: "http://example.test/health",
      fetchImpl: (async () => ({
        ok: false,
        json: async () => ({ indexed_develop_sha: SHA }),
      })) as unknown as typeof fetch,
    });
    expect(notOk).toBeNull();

    const badShape = await lib.fetchFlowintelHealth({
      url: "http://example.test/health",
      fetchImpl: (async () => ({
        ok: true,
        json: async () => ({ status: "ok" }),
      })) as unknown as typeof fetch,
    });
    expect(badShape).toBeNull();
  });

  it("composes a brief with preamble via the CLI and still exits 0 when Flow Intel is unreachable", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lane-brief-"));
    const briefFile = path.join(dir, "brief.md");
    const outFile = path.join(dir, "out.md");
    fs.writeFileSync(briefFile, "Lane task: fix the widget\n");
    const env = {
      ...process.env,
      FLOWINTEL_HEALTH_URL: "http://127.0.0.1:1/health",
    };
    try {
      const r = spawnSync(process.execPath, [BIN, briefFile], {
        cwd: REPO,
        encoding: "utf8",
        env,
      });
      expect(r.status).toBe(0);
      expect(r.stdout).toContain(
        "## Flow Intel — query before claiming code facts",
      );
      expect(r.stdout).toContain("## Flow Control lane contract");
      expect(r.stdout).toContain("Lane task: fix the widget");

      const withOut = spawnSync(
        process.execPath,
        [BIN, briefFile, "--out", outFile],
        { cwd: REPO, encoding: "utf8", env },
      );
      expect(withOut.status).toBe(0);
      expect(withOut.stdout).toBe("");
      expect(fs.readFileSync(outFile, "utf8")).toContain(
        "Lane task: fix the widget",
      );

      const missing = spawnSync(process.execPath, [BIN], {
        cwd: REPO,
        encoding: "utf8",
        env,
      });
      expect(missing.status).not.toBe(0);
      expect(missing.stderr).toContain("usage: npm run lane:brief");
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it("documents the rule and lane contract where lint:docs can resolve them", () => {
    const workflow = read("harness", "docs", "WORKFLOW.md");
    expect(workflow).toContain(
      "[Flow Intel and Flow Control lane contract](#flow-intel-and-flow-control-lane-contract)",
    );
    const section = workflow.slice(
      workflow.indexOf("## Flow Intel and Flow Control lane contract"),
      workflow.indexOf("## Commit convention"),
    );
    expect(section).toContain("npm run lane:brief");
    expect(section).toContain("npm run feature:start");
    expect(section).toContain("npm run feature:finish");
    expect(section).toContain("origin/develop");
    expect(read("harness", "README.md")).toContain("`lane-brief`");
    expect(read("harness", "HARNESS.md")).toContain(
      "## Flow Intel and Flow Control",
    );
  });
});
