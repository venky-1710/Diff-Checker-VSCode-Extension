# Contributing

## Project structure

```
src/
├── extension/        VS Code extension host (commands, webview provider, configuration)
├── services/         Diff engine, file comparison, and export logic (no VS Code API dependency)
├── shared/            Types and message validators shared by host and webview
└── webview-ui/        React UI rendered inside the webview panel and sidebar view
tests/
├── unit/              Vitest unit tests (diff engine, export, validators, UI components)
└── integration/       VS Code Extension Test Framework tests (activation, commands, config)
```

The webview communicates with the extension host through a typed, validated message protocol
(`src/shared/types/messages.ts`, enforced by `src/shared/validators/messageValidators.ts`) — the
host never trusts a message from the webview without validating its shape first.

## Development setup

Prerequisites: Node.js ≥ 22, npm, VS Code.

```bash
git clone <this-repo-url>
cd text-diff-checker
npm install
```

### Running locally

Open the folder in VS Code and press **F5** — this builds the project and launches an
**Extension Development Host** with the extension loaded. Run **"Text Diff Checker: Open"**
from the Command Palette there, or open the Text Diff Checker icon in the Activity Bar.

### Build commands

```bash
npm run build             # Build webview (Vite) + compile extension host (tsc)
npm run typecheck         # Type-check both the extension host and the webview
npm run lint               # ESLint
npm run test:unit         # Vitest unit tests
npm run test:integration  # VS Code Extension Test Framework (downloads VS Code on first run)
npm run test              # Unit + integration tests
```

> **Windows note:** `npm run test:integration` requires the project path to contain no spaces
> (a limitation of `@vscode/test-electron`'s module resolution on Windows). It runs correctly in
> CI, where checkout paths never contain spaces.

### Packaging

```bash
npm run package   # Builds and produces a .vsix via @vscode/vsce
```

Install the resulting VSIX locally with:

```bash
code --install-extension text-diff-checker-<version>.vsix
```

## Publishing to the VS Code Marketplace

Publishing uses **OIDC Trusted Publishing** — GitHub Actions authenticates to the Marketplace
directly via a short-lived token exchange, with no stored secret at all.

Registering a publisher and publishing an extension are both free; there is no Marketplace fee.

One-time setup before the first release:

1. **Register a publisher** at https://marketplace.visualstudio.com/manage, matching the
   `publisher` field in `package.json`.
2. On that publisher's page, open **Trusted Publishing** → **Create**, and fill in:
   - **Repository owner**: the GitHub org/user that owns this repo
   - **Repository**: this repo's name
   - **Workflow**: `publish.yml`
   - **Environment**: leave empty
3. Select **Create**. For a private repository the first release workflow run must happen within
   48 hours of creating the policy; the first successful run activates the policy permanently.

No GitHub secret is required — `publish.yml` already requests the `id-token: write` permission
needed for the OIDC token exchange.

Releasing:

```bash
git tag v0.1.0
git push origin v0.1.0
```

Pushing a `v*.*.*` tag triggers `.github/workflows/publish.yml`, which lints, type-checks, tests,
builds, packages, uploads the `.vsix` as a build artifact, and publishes to the Marketplace via
`vsce publish --oidc`.

## Known limitations

- `ignoreEmptyLines` compares against a filtered line sequence, so displayed line numbers refer to
  the filtered (not original) line positions when that option is enabled.
- Word/character-level highlighting pairs each removed line with the next added line; it does not
  attempt cross-line move detection.

## Pull requests

Please run `npm run lint`, `npm run typecheck`, and `npm run test:unit` before submitting.
