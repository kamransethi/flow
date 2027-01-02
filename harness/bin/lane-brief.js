#!/usr/bin/env node
/**
 * Compose a Flow Control lane brief with the Flow Intel protocol, the Flow Control lane
 * contract and an advisory index-freshness line (spec 285).
 *
 *   node harness/bin/lane-brief.js <brief-file> [--out <file>]
 *
 * Advisory only: Flow Intel unreachable still prints preamble + brief, exit 0.
 */
"use strict";

const fs = require("fs");
const { git } = require("../lib/worktreeCleanup");
const { buildLaneBrief, fetchFlowintelHealth } = require("../lib/laneBrief");

function originSha() {
  try {
    return git(process.cwd(), [
      "rev-parse",
      "--verify",
      "origin/develop",
    ]).trim();
  } catch {
    return null;
  }
}

function parseArgs(argv) {
  let briefFile = null;
  let out = null;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--out") {
      out = argv[i + 1] || null;
      if (!out) throw new Error("lane:brief: --out needs a file path");
      i += 1;
    } else if (arg.startsWith("--")) {
      throw new Error(`lane:brief: unknown option ${arg}`);
    } else if (!briefFile) {
      briefFile = arg;
    } else {
      throw new Error(`lane:brief: unexpected argument ${arg}`);
    }
  }
  if (!briefFile) {
    throw new Error("usage: npm run lane:brief -- <brief-file> [--out <file>]");
  }
  return { briefFile, out };
}

async function main() {
  const { briefFile, out } = parseArgs(process.argv.slice(2));
  const brief = fs.readFileSync(briefFile, "utf8");
  const health = await fetchFlowintelHealth();
  const text = buildLaneBrief({ brief, health, originSha: originSha() });
  if (out) fs.writeFileSync(out, text);
  else process.stdout.write(text);
}

main().catch((err) => {
  process.stderr.write(`${err.message}\n`);
  process.exit(2);
});
