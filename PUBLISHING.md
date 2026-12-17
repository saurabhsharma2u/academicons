# Publishing & npm provenance

This repository is the maintained replacement for the original Academicons
project. The package is published to npm as `@scholaricons/icons`; the original
`academicons` npm name remains with the upstream project (inactive since
Sept 2025).

> **Current release status:** `@scholaricons/icons` `1.0.1` is prepared but has
> **not** been published yet. Do not push a `v*` tag or run a non-dry-run
> publish until the one-time bootstrap and trusted-publisher setup below are
> complete.

## Why OIDC / provenance

npm provenance attestations record *where and how* a package was built, letting
consumers cryptographically verify a published tarball really came from this
repo's CI. With **trusted publishing**, GitHub Actions mints a short-lived OIDC
token for the run; npm exchanges that token for a scoped publish credential and
automatically attaches provenance. No long-lived `NPM_TOKEN` secret is
required.

## Requirement: package must exist first

npm trusted publishing can only be configured for a package that **already
exists** on the npm registry. Since `@scholaricons/icons` is a new package, the first
release must be bootstrapped once by a logged-in maintainer:

1. Ensure the repository is **public**.
2. Make sure `package.json` has the intended release version (`1.0.1`).
3. From a maintainer machine logged into npm with 2FA enabled:

   ```sh
   pnpm install --frozen-lockfile
   pnpm run build
   pnpm run verify
   npm publish --access public
   ```

4. Configure trusted publishing for the newly created package (below).
5. Use the API/Tags UI to disable token-based publishing if desired (npm
   recommends requiring 2FA and disallowing tokens once trusted publishing is
   configured).

## Configure trusted publishing (GitHub Actions OIDC)

For package `@scholaricons/icons` on npmjs.com → **Settings → Trusted Publisher →
GitHub Actions**, enter:

- **Organization or user:** `saurabhsharma2u`
- **Repository:** `scholaricons`
- **Workflow filename:** `publish.yml` (filename only)
- **Environment name:** leave blank unless the workflow adds one

Or with npm CLI 11.10+ (requires package ownership and 2FA):

```sh
npm trust github @scholaricons/icons \
  --repo saurabhsharma2u/scholaricons \
  --file publish.yml \
  --yes
```

Workflow requirements (all present in `.github/workflows/publish.yml`):

- `permissions.id-token: write` for OIDC token generation.
- GitHub-hosted runner (self-hosted runners are not supported).
- Node 24 (npm CLI ≥ 11.5.1; trusted publishing requires npm ≥ 11.5.1 and
  Node ≥ 22.14).
- `actions/setup-node` with `registry-url: https://registry.npmjs.org`.
- `package.json` `repository.url` matching the GitHub repository.
- Publish via the npm CLI (`npm publish`) so OIDC detection and provenance work;
  no `NPM_TOKEN` secret is passed.

## What exists now

- `.github/workflows/publish.yml` — OIDC trusted-publishing workflow:
  - triggers on `v*` tag pushes and manual `workflow_dispatch` (whose
    `dry_run` input defaults to `true`),
  - runs a read-only verify/build job (frozen install, build, and
    `pnpm run verify`: artifact freshness, codepoints, geometry, visual diff),
  - runs a separate minimal publish job that holds `id-token: write` but never
    installs dependencies or runs build code; it publishes only the committed
    package contents from the verified checkout,
  - checks the npm CLI version and verifies a release tag matches
    `package.json` version (non-dry-run manual dispatches must run from
    `master`),
  - runs `npm publish --dry-run --access public` for manual dry runs,
  - runs `npm publish --provenance --access public` via OIDC for release tags
    or `workflow_dispatch` from `master` with `dry_run: false`.
- `package.json` sets `publishConfig.access: public` and
  `publishConfig.provenance: true`.
- Actions are pinned to full commit SHAs; the `GITHUB_TOKEN` is least-privilege
  per job, and `actions/checkout` uses `persist-credentials: false`.
- Vulnerability pins/patches for transitive dev dependencies live in
  `pnpm-workspace.yaml`; `pnpm audit` is clean.

## Cut a release

After the one-time bootstrap and trusted-publisher setup:

1. Confirm committed artifacts match a fresh build:
   `pnpm run build && pnpm run deploy && pnpm run verify`.
2. Bump `version` in `package.json` (currently `1.0.1`) and commit it via PR.
3. Either:
   - push the matching tag:

     ```sh
     git tag v1.0.1
     git push origin v1.0.1
     ```

   - or run the **Publish to npm** workflow manually from `master` with
     `dry_run: false`.
4. Confirm `npm view scholaricons` shows the new version plus
   `_npmUser.trustedPublisher` and an `attestations.provenance` block.

For a no-release sanity check, run the **Publish to npm** workflow manually
with the default `dry_run: true`.

## Tarball contents

```sh
npm pack --dry-run
```

confirms the published tarball contains `css/` (`scholaricons.css`,
`scholaricons.min.css`, `base.css`), `fonts/` (all 5 formats incl. `.woff2`),
`icons/` (per-icon ESM modules + TypeScript declarations + barrel), `svg/`
(raw SVGs), `sprite.svg`, `iconify.json`, `codepoints.json`, `README.md`,
`LICENSE`, `LICENSE-MIT`, and `package.json` via the `files` allowlist.
