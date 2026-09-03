# Publishing & npm provenance (prep — not live)

This package is published to npm. This page documents the **prepared but not yet
enabled** provenance workflow so that a future release is cryptographically tied
to the specific GitHub Actions run + commit that built it.

> **Status: NOT LIVE.** Nothing here has been configured on GitHub or npm yet,
> and the publish workflow is deliberately inert. Do not cut a release based on
> it until [Activate a real release](#activate-a-real-release) is followed.

## Why provenance

npm provenance attestations record *where and how* a package was built, letting
consumers cryptographically verify a published tarball really came from this
repo's CI. It works via **trusted publishing with OIDC**: GitHub Actions requests
a short-lived OIDC token, exchanges it at npm's trusted-publishing endpoint, and
npm can verify it against the actual workflow/commit that produced the artifact.

## Requirements / caveats (current as of 2026)

- **Public repo.** npm only generates provenance for packages published from
  **public** source repositories. This repo is currently **private**, so
  provenance cannot be emitted until it is made public.
- **Public package.** The published package must be public (`--access public`),
  which it is.
- **Trusted publishing (OIDC)** is the mechanism. npm also honors a legacy
  `--provenance` flag, but with trusted publishing it is emitted automatically —
  the workflow still passes the flag for explicit library compatibility.
- **No long-lived token required.** `pnpm publish` exchanges the Actions OIDC
  token for a short-lived npm token; a static `NPM_TOKEN` secret is not needed
  when trusted publishing is configured, and only used as a fallback.
- Requires `permissions.id-token: write` *and* `actions/setup-node` with
  `registry-url: https://registry.npmjs.org` (both are already in the workflow).

## What exists now

- `.github/workflows/publish.yml` — a **draft, disabled** publish workflow:

  - triggers on `workflow_dispatch` only, with a `dry_run` input that **defaults
    to true** (a real publish requires someone to explicitly set `dry_run: false`),
  - the tag-push trigger is present only as a comment (`v*`),
  - the `Publish to npm` step is gated behind `if: false` — so it can never run,
  - grants `id-token: write` (with `contents: read`), plus
    `actions/setup-node` with `registry-url: https://registry.npmjs.org`,
  - builds via `pnpm`, promotes `fonts-new/` → `css/`/`fonts/`, then
    `pnpm publish --provenance --access public`.

  It will not publish anything regardless of inputs.

## Activate a real release

When you actually want to cut a release **and** you have made the repo public:

1. Make the repo **public** (required for provenance; still required even though
   the package itself is public).
2. Configure npm **trusted publishing** for the `academicons` package mapping to
   this repository (GitHub: `saurabhsharma2u/academicons`), the branch,
   GitHub environment, and the `.github/workflows/publish.yml` basename.
3. Review `.github/workflows/publish.yml` and:
   - uncomment the `push: tags: ['v*']` trigger (or keep `workflow_dispatch`),
   - flip the publish step's `if: false` → `if: true` (or replace with a
     `dry_run == 'false'` guard),
   - remove the temporary SAFETY step if it still references a placeholder.
4. Run the workflow with `dry_run: false`. Confirm npm registry metadata then
   shows `_npmUser.trustedPublisher` and an `attestations.provenance` block.

Do **not** do the above until all three are true: repo public, trusted publishing
configured, and the workflow reviewed.

## Taking it even further (optional)

- **cdnjs / jsdelivr / unpkg:** the npm tarball is what these CDNs serve from the
  registry; `npm pack --dry-run` (below) confirms exactly what ships.
- **GitHub release provenance**: separate feature — attach the npm provenance to
  a GitHub release for end-to-end SLSA.

## Appendix — what the tarball contains

```sh
pnpm pack --dry-run
```

confirms the published tarball = `css/` (`academicons.css`, `.min.css`,
`base.css`), `fonts/` (all 5 formats incl. `.woff2`), `svg/`, `README.md`,
`package.json` (the `files` allowlist in `package.json`).