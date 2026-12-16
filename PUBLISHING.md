# Publishing & npm provenance

This repository is the maintained replacement for the original Academicons
project. The package is published to npm as `academicons`.

> **Current release status:** the fork's `2.0.0` release has not been published
> yet. npm still serves `1.9.5` from the original `jpswalsh/academicons`
> repository. Publishing `2.0.0` requires access to the `academicons` package
> on npm (transfer or maintainer access) and a configured trusted publisher.

## Why provenance

npm provenance attestations record *where and how* a package was built, letting
consumers cryptographically verify a published tarball really came from this
repo's CI. It works via **trusted publishing with OIDC**: GitHub Actions requests
a short-lived OIDC token, exchanges it at npm's trusted-publishing endpoint, and
npm can verify it against the actual workflow/commit that produced the artifact.

## Requirements / caveats

- **Public repo.** npm only generates provenance for packages published from
  **public** source repositories. Make this repository public before cutting a
  release.
- **Public package.** The published package must be public (`--access public`),
  which it is.
- **Trusted publishing (OIDC)** is configured on npm for repository
  `saurabhsharma2u/academicons`, workflow `publish.yml`, and the release
  environment/branch. No long-lived token is required.
- Requires `permissions.id-token: write` and `actions/setup-node` with
  `registry-url: https://registry.npmjs.org` (both are in the workflow).

## What exists now

- `.github/workflows/publish.yml` — **active** release workflow:
  - triggers on `v*` tag pushes and manual `workflow_dispatch` (whose
    `dry_run` input defaults to `true`),
  - installs pnpm/Node/Python deps with the frozen lockfile,
  - builds and verifies codepoint / geometry / visual contracts,
  - promotes `fonts-new/` → `css/` + `fonts/` and fails if the committed
    artifacts are out of sync with the fresh build,
  - runs `pnpm publish --dry-run --access public` for manual dry runs and
    `pnpm publish --provenance --access public` for real publishes.

## Cut a release

1. Ensure the repository is **public**.
2. Configure npm **trusted publishing** for the `academicons` package mapping
   to this repository and workflow file `publish.yml`.
3. Bump `version` in `package.json` (currently `2.0.0`) and commit it.
4. Run the **Publish to npm** workflow manually with `dry_run: false` to verify,
   or push a matching tag (`git tag v2.0.0 && git push origin v2.0.0`).
5. Confirm npm registry metadata shows `_npmUser.trustedPublisher` and an
   `attestations.provenance` block.

## Tarball contents

```sh
pnpm pack --dry-run
```

confirms the published tarball contains `css/` (`academicons.css`,
`academicons.min.css`, `base.css`), `fonts/` (all 5 formats incl. `.woff2`),
`svg/`, `README.md`, `LICENSE`, and `package.json` via the `files` allowlist.
