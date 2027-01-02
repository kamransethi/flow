/** @jest-environment node */
/**
 * scripts/release.mjs pushes develop and the version tag, whose pre-push
 * hook can run the full gate (build, Jest, Playwright smoke). Captured into
 * execSync's buffer, that output overflowed it (ENOBUFS) and killed the push
 * after the tag was made, so every push must stream its output instead.
 */
import * as fs from "fs";
import * as path from "path";

const SCRIPT = path.resolve(__dirname, "../../../scripts/release.mjs");

describe("release.mjs", () => {
  it("uses the shared vsce flags that rewrite relative README links", () => {
    const source = fs.readFileSync(SCRIPT, "utf8");
    expect(source).toMatch(
      /import \{[^}]*VSCE_PACKAGE_FLAGS[^}]*\} from ['"]\.\/lib\/packaging\.js['"]/,
    );
    expect(source).toContain("npx vsce package ${VSCE_PACKAGE_FLAGS}");
    expect(source).not.toContain("--no-rewrite-relative-links");
  });

  it("restores a temporary package identity on errors and signals", () => {
    const source = fs.readFileSync(SCRIPT, "utf8");
    expect(source).toContain("restoreActiveTemporaryPackage");
    expect(source).toMatch(/process\.on\(signal/);
  });

  it("streams the output of every git push instead of buffering it", () => {
    const source = fs.readFileSync(SCRIPT, "utf8");
    const pushes = source.match(/run\([`']git push[^\n]*/g) ?? [];
    expect(pushes.length).toBeGreaterThanOrEqual(2);
    for (const call of pushes) {
      expect(call).toMatch(/stdio: 'inherit'/);
    }
  });

  it("keeps the SSH connection alive during the slow pre-push gate", () => {
    const source = fs.readFileSync(SCRIPT, "utf8");
    expect(source).toMatch(/ServerAliveInterval=\d+/);
    const pushes = source.match(/run\([`']git push[^\n]*/g) ?? [];
    for (const call of pushes) {
      expect(call).toMatch(/env: pushEnv/);
    }
  });

  it("splits readiness (full gate + stamp) from the fast release path", () => {
    const source = fs.readFileSync(SCRIPT, "utf8");
    expect(source).toContain("npm run release:ready");
    expect(source).toContain("runReadiness()");
    expect(source).toContain("requireReadinessStamp()");
    // The fast path refuses an unstamped HEAD before fetching/tokens/docs build.
    expect(source).toContain(
      "if (!opts.dryRun && !opts.ready) requireReadinessStamp();",
    );
    const stampCheck = source.indexOf(
      "if (!opts.dryRun && !opts.ready) requireReadinessStamp();",
    );
    expect(stampCheck).toBeLessThan(source.indexOf("git fetch origin --tags"));
    expect(stampCheck).toBeLessThan(
      source.indexOf("releaseCredentials.resolveToken"),
    );
    expect(stampCheck).toBeLessThan(source.indexOf("checkDocs()"));
    // Full gate runs only inside readiness and writes the stamp after passing.
    expect(source).not.toContain("\nrunGate();");
    const gate = source.indexOf("run('npm run gate:release'");
    const stamp = source.indexOf("fs.writeFileSync(readinessStampPath()");
    expect(gate).toBeGreaterThan(-1);
    expect(stamp).toBeGreaterThan(gate);
    expect(source.indexOf("npm run build:release")).toBeGreaterThan(-1);
    expect(source.indexOf("fs.writeFileSync(packageJsonPath")).toBeGreaterThan(
      source.indexOf("if (opts.ready)"),
    );
  });

  it("reverts the version bump when the release build/package fails", () => {
    const source = fs.readFileSync(SCRIPT, "utf8");
    expect(source).toMatch(
      /run\('npm run build:release'[^\n]*\);\n[\s\S]*?rollbackRelease\(nextVersion\)/,
    );
    expect(source).toMatch(
      /if \(packError\) \{\n\s+rollbackRelease\(nextVersion\);/,
    );
  });

  it("preflights packaging assets, display-name conflicts, push access and prints a retrospective", () => {
    const source = fs.readFileSync(SCRIPT, "utf8");
    expect(source).toContain("checkPackagingAssets(pkgBefore)");
    expect(source).toContain("checkGitPushAccess()");
    expect(source).toContain("await checkListingIdentity(pkgBefore, products)");
    expect(source).toContain("Release retrospective:");
    expect(source).toContain("What went wrong:");
    expect(source).toContain("How we can improve:");
    expect(source).toContain("verifyOpenVsxVersion");
    expect(source).toContain("checkGh();\ncheckDocs();");
    expect(source).toContain("gh release create");
    expect(source).not.toContain("no-github-release");
    expect(source).toContain("pages.source?.branch !== 'gh-pages'");
  });
});

describe("release-branch pre-push hook", () => {
  const hook = fs.readFileSync(
    path.resolve(__dirname, "../../../harness/githooks/pre-push"),
    "utf8",
  );

  it("skips the full gate when only version/changelog files changed since the last gated commit", () => {
    expect(hook).toContain("flow-release-gate");
    expect(hook).toMatch(
      /package\\\.json\|package-lock\\\.json\|CHANGELOG\\\.md/,
    );
  });

  it("shares one gate command and one stamp with release.mjs", () => {
    const source = fs.readFileSync(SCRIPT, "utf8");
    expect(hook).toContain("npm run gate:release");
    expect(source).toContain("npm run gate:release");
    expect(source).toContain("flow-release-gate");
  });

  it("records the gated commit only after the gate passes", () => {
    expect(hook.indexOf('echo "$local_sha" > "$stamp_file"')).toBeGreaterThan(
      hook.indexOf("npm run gate:release"),
    );
  });
});

describe("release.mjs --skip-openvsx", () => {
  const source = fs.readFileSync(SCRIPT, "utf8");

  it("accepts the flag without changing the readiness/fast split", () => {
    expect(source).toContain("--skip-openvsx");
    expect(source).toContain(
      "rawArgs.filter((arg) => arg !== '--skip-openvsx')",
    );
  });

  it("skips Open VSX token verification, publish and version verification", () => {
    expect(source).toContain(
      "if (!skipOpenvsx) {\n      try {\n        capture(`npx ovsx verify-pat",
    );
    expect(source).toContain(
      "if (!skipOpenvsx) {\n    steps.push({\n      label: `${item.product.id} → Open VSX`",
    );
    expect(source).toContain("skipOpenvsx\n    ? 'skipped (--skip-openvsx)'");
    expect(source).toContain("skipped with --skip-openvsx");
  });
});
