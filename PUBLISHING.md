# Publishing & npm provenance

This repository is the maintained replacement for the original Academicons
project. The package is published to npm as `@scholaricons/icons`; the original
`academicons` npm name remains with the upstream project (inactive since
Sept 2025).

## Why OIDC / provenance

npm provenance attestations record *where and how* a package was built, letting
consumers cryptographically verify a published tarball really came from this
repo's CI. With **trusted publishing**, GitHub Actions mints a short-lived OIDC
token for the run; npm exchanges that token for a scoped publish credential and
automatically attaches provenance. No long-lived `NPM_TOKEN` secret is
required.

Trusted publishing is configured for `@scholaricons/icons` (GitHub Actions,
repo `saurabhsharma2u/scholaricons`, workflow `publish.yml`).

## Trusted publishing settings (for reference)

If the setting ever needs to be recreated, on npmjs.com → **Settings → Trusted
Publisher → GitHub Actions**, enter:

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

The publish workflow triggers on `v*` tag pushes and manual `workflow_dispatch`
(whose `dry_run` input defaults to `true`), runs a read-only verify/build job,
and publishes from a separate minimal job that holds `id-token: write` but
never installs dependencies or runs build code.

## Cut a release

1. Confirm committed artifacts match a fresh build:
   `pnpm run build && pnpm run deploy && pnpm run verify`.
2. Bump `version` in `package.json`, update version strings in `docs/index.html`,
   and commit via PR.
3. Either:
   - push the matching tag:

     ```sh
     git tag vX.Y.Z
     git push origin vX.Y.Z
     ```

   - or run the **Publish to npm** workflow manually from `master` with
     `dry_run: false`.
4. Confirm `npm view @scholaricons/icons` shows the new version plus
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
