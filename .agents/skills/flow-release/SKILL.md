---
name: flow-release
description: Cut and publish a Flow release from develop to the VS Code Marketplace, Open VSX, GitHub Release and docs site. Use when the owner asks to release, cut a version or publish.
---

# flow-release

Release from the main checkout on `develop` in two stages so the slow checks and content fixes happen before the release itself:

1. **Release readiness** (`npm run release:ready`) — reconcile changelog/docs/budgets, fix anything, run the cheap preflight, release build verification and the full release gate, and stamp `develop` HEAD.
2. **Fast release** (`npm run release`) — requires that stamp covering HEAD (only `CHANGELOG.md` / `package*.json` may differ since it was written), then cuts version/changelog, builds and packages the VSIXs, tags/pushes, publishes both marketplaces, creates the GitHub Release and triggers the docs deploy. Never release without a readiness stamp, and never edit content files during the fast release.

Every release publishes the VSIXs to the VS Code Marketplace and Open VSX, pushes the tag, creates the GitHub Release with the primary VSIX attached, and deploys the docs site to GitHub Pages through `.github/workflows/release-docs.yml` (`gh-pages` branch). The release script owns preflight, gate, version/changelog cut, VSIX packaging, tag/push, registry publication, the GitHub Release and the retrospective; never publish manually except when recovering from the script's printed partial-failure commands.

## 0. Preflight (readiness)

1. Run `git -C <main-checkout> status --short --branch`; you must be on `develop`, clean and in sync with `origin/develop` (finish any feature worktree first). Do not release from a feature worktree.
2. Decide the product IDs for this release:
   - default (omit flags): `kamransethi.gpt-ai-markdown-editor`
   - include the legacy listing: `--product-id kamransethi.gpt-ai-markdown-editor --product-id legacy-publisher.gpt-ai-markdown-editor`
   - repeat `--product-id <publisher>.<name>` for any other IDs; the supplied set is exactly what will be built and auto-published, and must include the package identity (`kamransethi.gpt-ai-markdown-editor`) as the primary product.
3. The script requires `npm run docs:build` to pass and GitHub Pages to serve the `gh-pages` branch; enable Pages from the `gh-pages` branch in the repository settings once if it is not configured. Never skip the GitHub Release or docs deploy.
4. The script enforces these cheap listing checks; fix failures with a normal verified commit on `develop` (not during the fast release) and rerun readiness:
   - **Identity and display name.** The current listing is `kamransethi.gpt-ai-markdown-editor` with display name **Flow Markdown Editor** in `package.nls.json`. The Marketplace rejects extension names already taken (e.g. `flow`) and duplicate display names across publishers (e.g. `Flow` is used by FlowTeam.Flow); if changing either, search both registries first — the script checks exact display-name conflicts on VS Code Marketplace and Open VSX.
   - **Icon.** `icon.png` must be a PNG/JPEG no larger than 1024x1024 (`releaseChecks.validateIcon`).
   - **README media.** Relative README image targets must exist; packaging rewrites them to the repository's release branch via `scripts/lib/packaging.js` (`BASE_IMAGES_URL` / `BASE_CONTENT_URL`, currently `develop`). A dead branch makes both marketplace listings show broken screenshots.
   - **Push access.** `git push --dry-run --no-verify origin develop` must succeed (the script checks it); fix credentials with `gh auth setup-git` rather than after packaging.
5. Confirm `gh auth status` is signed in; the script creates the GitHub Release and checks Pages with `gh`.
6. Credentials live in `CREDENTIALS.env` (never read them into a message or log): per publisher `VSCODE_MARKETPLACE_PAT_<PUBLISHER>` / `OPEN_VSX_PAT_<PUBLISHER>`, fallback `VSCODE_MARKETPLACE_PAT` / `OPEN_VSX_PAT`. Tell the owner the missing key name if the script reports one; never ask them to paste a token in chat.

## 1. Release readiness: reconcile, fix, stamp

1. Run `npm run release -- --dry-run` with the chosen flags. It prints the computed version, commits since the last release tag, product IDs/VSIX paths and current notes without network calls, docs builds, credentials or writes. It reads local tags only; run `git fetch --tags` first if remote tags may be newer, then confirm the printed version matches the real release.
2. Read the commits since the last release tag printed by `--dry-run`. Compare them with `CHANGELOG.md` `## [Unreleased]`; some vibecoded changes may have skipped the Flow spec process, so add missing user-facing entries in plain end-user language (grouped Added / Changed / Fixed as appropriate).
3. Run `node harness/bin/docs-delta.js --since <last-tag>` when there is a previous tag, or review the changed commands/settings/features from the commit list, and update affected docs pages/screenshots. The script requires `npm run docs:build` to pass and deploys the site from the published GitHub Release.
4. Check `scripts/lib/bundleBudgets.js` for stale rows (budget = release-build size + 10 percent, rounded up to the next KiB) if webview CSS or bundles changed; `npm run release:ready` runs `npm run build:release` (including `verify-build`) and reports any stale budget before the gate.
5. Commit every readiness fix on `develop` (normal commit; `npm run gate` or the readiness run validates it), then run `npm run release:ready` with the chosen product flags. It runs the cheap preflight, `npm run build:release` and the full `gate:release` (lint + build + Jest + full Playwright + full E2E), then stamps this HEAD. Fix failures forward and rerun until it stamps cleanly.
6. Re-run `npm run release -- --dry-run` and show the owner: computed version, the full changelog notes, selected product IDs (and VSIX paths), and the commit list since the last tag. Wait for explicit confirmation. Remember registry publication is irreversible per version.

## 2. Fast release

1. After approval, run `npm run release` with the same product flags from the main checkout on `develop`. It refuses when HEAD is not covered by the readiness stamp (anything other than version/changelog files changed since the stamp) — in that case go back to section 1, do not skip. When stamped it runs: cheap preflight (dependencies, icon/README media/packaging bases, git push dry-run, token verification, display-name conflict check, `gh` auth, `docs:build` and GitHub Pages serving `gh-pages`) → version/changelog cut → release build and one VSIX per product ID → commit/tag/push `develop` + tag → publish each VSIX to the VS Code Marketplace and Open VSX → GitHub Release with the primary VSIX attached (which triggers `release-docs.yml` to deploy the docs site) → registry version verification → `Release retrospective` summary. No full test gate runs in this stage.
2. After the release, confirm the `release-docs.yml` run succeeded and `https://kamransethi.github.io/Flow/` serves the new `latest.vsix`; record a follow-up if Pages lagged.

## 3. Retrospective and state

1. The script ends with a `Release retrospective` block naming what went wrong, how to improve and any skipped steps/follow-ups. Write the Flow Harness feedback fragment under `harness/state/feedback/` named `<YYYY-MM-DD>-release-v<version>.md` with exactly one table row (`| Date | Spec | Friction | Proposed fix |`, using `release/v<version>` as the spec slug) — include the session's own setup friction/fixes as well as what the script detected; use `None.` / `None.` when clean. Follow `harness/state/feedback/README.md`.
2. Add a handoff fragment under `harness/state/handoffs/` for the release session and update `harness/state/STATE.md` Now/Next/Blockers on `develop`. Commit these state updates (`chore(state): record v<version> release`) and push `develop`. The release tag stays on the release commit; do not move or amend it.
3. In your final message to the owner, report: version and VSIX path, both registry URLs and their verification status (Open VSX may still be in moderation, and a Marketplace version can sit in pending validation while the public listing keeps the previous version), the GitHub Release URL, the docs site URL/deploy status, what went wrong, how we can improve, and any manual follow-up. Do not edit earlier feedback or handoff fragments.

## Failure handling

- The script prints exact retry commands and CREDENTIALS.env key names without token values. Relay them; never print or pass a token on a command line.
- Never force-push, rewrite history, skip hooks, unpublish a version or move a pushed release tag to "fix" a release. Fix preflight failures forward on `develop` with a normal verified commit and release again; the script picks the next date version. If a publish step failed after the tag was pushed and no upload succeeded, use the printed recovery commands; if a version was already published, fix forward with a new version.
- If a registry version is reported pending after upload, do not republish it: Open VSX can keep a version inactive in moderation for a few minutes. Check the listing later and record the wait in feedback if it recurs.
