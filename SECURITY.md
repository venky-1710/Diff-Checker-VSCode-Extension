# Security

## Supported versions

Only the latest published version of Text Diff Checker receives security fixes.

## Reporting a vulnerability

If you discover a security issue, please open a private report via GitHub's
"Report a vulnerability" feature on this repository, rather than filing a public issue.

## Security design notes

- All text comparison runs locally; no network requests are made, and no telemetry is collected.
- The webview is loaded with a strict Content Security Policy (`default-src 'none'`), a
  per-render nonce for its single script tag, and `localResourceRoots` scoped to the
  extension's own `dist/webview-ui` folder.
- Every message received from the webview is validated (`src/shared/validators/messageValidators.ts`)
  before the extension host acts on it; malformed or unrecognized messages are rejected.
- Exported HTML escapes all comparison content, so pasted text cannot inject executable markup
  into the exported file.
- No secrets, tokens, or credentials are required for any core feature or for publishing. Marketplace
  releases use OIDC Trusted Publishing (`vsce publish --oidc`): GitHub Actions authenticates via a
  short-lived token exchange scoped to this repository's `publish.yml` workflow, with no stored
  secret anywhere in the repository or its CI configuration.
