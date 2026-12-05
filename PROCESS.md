# Text Diff Checker — Full Process Guide

One place for the whole lifecycle: local setup, daily development, releasing a new version, and
troubleshooting. For what the extension *does* (as a user), see [README.md](README.md). For
project structure and build commands, see [CONTRIBUTING.md](CONTRIBUTING.md).

---

## 1. One-time project setup (already done, for reference)

1. **Publisher registration** — a publisher identity on the Marketplace, free, tied to a
   Microsoft account.
   - https://marketplace.visualstudio.com/manage → **Create publisher**
   - Publisher ID must exactly match `publisher` in `package.json` (`venky-1710`).

2. **Trusted Publishing policy** — lets GitHub Actions publish without ever storing a token.
   - On the publisher's page → **Trusted Publishing** tab → **Create**
   - Fields:
     - Repository owner: `venky-1710`
     - Repository: `Diff-Checker-VSCode-Extension`
     - Workflow: `publish.yml`
     - Environment: *(left empty)*
   - The policy activates permanently after its first successful workflow run.
   - No GitHub secret is needed. `publish.yml` requests the `id-token: write` permission and
     publishes with `vsce publish --oidc`.

   > Context: Azure DevOps global Personal Access Tokens (the older publishing method) were
   > retired by Microsoft on 2026-12-01. OIDC Trusted Publishing is the current, free, secretless
   > replacement — see https://developer.microsoft.com/blog/trusted-publishing-visual-studio-marketplace/

3. **Repository** — https://github.com/venky-1710/Diff-Checker-VSCode-Extension, default branch
   `master`.

---

## 2. Daily development loop

```bash
npm install            # once, or after pulling dependency changes
npm run lint            # ESLint
npm run typecheck       # tsc, both extension host and webview
npm run test:unit       # Vitest — fast, run constantly while coding
npm run build            # Vite (webview) + tsc (extension host) → dist/
```

Press **F5** in VS Code to launch an Extension Development Host with the build loaded. Try the
Activity Bar icon or `Ctrl+Alt+D` there.

> **Windows path note:** if your project folder path contains a space, `npm run test:integration`
> fails locally with a module-resolution error — this is a `@vscode/test-electron` limitation, not
> a bug in the code. It runs fine in CI (GitHub-hosted runners never have spaces in the checkout
> path).

---

## 3. CI (every push / PR to `master`)

`.github/workflows/ci.yml` runs automatically: lint → typecheck → unit tests → build → integration
tests (via `xvfb-run`, since Ubuntu runners are headless). Check results at:
https://github.com/venky-1710/Diff-Checker-VSCode-Extension/actions

---

## 4. Releasing a new version

1. **Make your changes**, commit and push them to `master` as normal (CI runs automatically).

2. **Bump the version** in `package.json` (`"version": "x.y.z"`) following semver:
   - patch (`0.1.1 → 0.1.2`) — bug fixes, small polish
   - minor (`0.1.x → 0.2.0`) — new features, backward compatible
   - major (`x.0.0 → (x+1).0.0`) — breaking changes

3. **Add an entry to `CHANGELOG.md`** describing what changed, under a new `## [x.y.z] - YYYY-MM-DD`
   heading.

4. **Commit the version bump:**
   ```bash
   git add package.json package-lock.json CHANGELOG.md
   git commit -m "Bump version to x.y.z"
   git push
   ```

5. **Tag and push the release:**
   ```bash
   git tag -a vx.y.z -m "vx.y.z: <one-line summary>"
   git push origin vx.y.z
   ```

   Pushing a `v*.*.*` tag triggers `.github/workflows/publish.yml`, which:
   lint → typecheck → unit tests → build → integration tests → package VSIX → upload VSIX as a
   build artifact → **publish to the Marketplace via OIDC** (`vsce publish --oidc`).

6. **Verify it actually went live** — don't just trust a green checkmark:
   - GitHub Actions run: https://github.com/venky-1710/Diff-Checker-VSCode-Extension/actions
   - Marketplace page (hard-refresh, it can take a few minutes to index a fresh publish):
     https://marketplace.visualstudio.com/items?itemName=venky-1710.text-diff-checker
   - Or query the public API directly for the authoritative current version:
     ```bash
     curl -s -X POST "https://marketplace.visualstudio.com/_apis/public/gallery/extensionquery" \
       -H "Content-Type: application/json" \
       -H "Accept: application/json;api-version=3.0-preview.1" \
       -d '{"filters":[{"criteria":[{"filterType":7,"value":"venky-1710.text-diff-checker"}]}],"flags":914}' \
       | grep -o '"version":"[^"]*"'
     ```

---

## 5. Installing / updating as a user

- From the Marketplace: search "Text Diff Checker" in VS Code's Extensions view, or
  https://marketplace.visualstudio.com/items?itemName=venky-1710.text-diff-checker → **Install**.
- From a local VSIX (e.g. to test a build before release):
  ```bash
  npm run package
  code --install-extension text-diff-checker-<version>.vsix
  ```

---

## 6. Troubleshooting notes (things we actually hit)

- **`git push` → HTTP 408 / "unexpected disconnect"`** — transient network timeout, not a real
  failure. Retry; if it keeps happening, `git config http.postBuffer 524288000` helps on flaky
  connections.
- **Marketplace page shows 404 right after a publish** — the page/search index can lag a few
  minutes behind a successful publish. Confirm via the API call above before assuming failure.
- **`npm run test:integration` fails with "Cannot find module ..." on Windows** — caused by a
  space in the project's folder path; `@vscode/test-electron`'s internal module resolution breaks
  on it. Not fixable without moving the project to a space-free path; CI is unaffected.
- **Stale `dist/` folder causing duplicated/incorrect files in a packaged VSIX** — always run
  `npm run build` (which runs `npm run clean` first) before `vsce package`, never package against
  a leftover `dist/`.
