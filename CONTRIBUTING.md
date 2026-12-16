# Contributing to ScholarIcons

## How to add a new icon

1. Add a monochrome SVG to [`svg/`](svg/) named `<icon>.svg` (and
   `<icon>-square.svg` for the square variant, matching existing pairings).
   Use `fill="currentColor"` and a `viewBox` starting at `0 0`. Raw Inkscape
   exports can be cleaned across the whole folder with `pnpm run optimize:svg`.
2. Build locally and promote the generated assets into the committed paths:

   ```sh
   pnpm install        # pinned pnpm via corepack; reads pnpm-lock.yaml
   pnpm run build
   pnpm run deploy     # promotes .build/fonts/ -> css/ + fonts/, .build/svg/ -> icons/ + sprite.svg, .build/iconify/ -> iconify.json
   ```

   The new icon is compiled into the font, its `.ai-<icon>` rule is emitted
   into `css/scholaricons.css`, it is added to `icons/` (ESM + types) and
   `sprite.svg`, and it receives the next free codepoint
   (`U+F113` and up — see [`CODEPOINTS.md`](CODEPOINTS.md)).
3. If the icon is brand-new, snapshot its geometry and record its codepoint
   so CI has a baseline to guard:

   ```sh
   pnpm run update-geometry-baseline
   ```

   (This appends the new icon to `baseline-geometry.json`. Only do this for
   genuinely new icons — for a deliberate redesign of an existing icon, see
   below.)
4. Run the full pipeline locally to confirm it passes before opening a PR:

   ```sh
   pnpm run verify
   ```

   Commit the regenerated `css/scholaricons.css`, `css/scholaricons.min.css`,
   `fonts/*`, `icons/*`, `sprite.svg`, and `iconify.json` together with your
   source changes. CI compares them against a fresh build and fails the PR if
   they are out of sync.

## What CI checks

The `build-icons.yml` GitHub Actions workflow runs on any PR or push touching
`svg/**`, `css/base.css`, `templates/**`, `.fantasticonrc.js`, or
`codepoints.json`:

- **Codepoint / class parity** (`compare-classes.js`): every icon in
  `codepoints.json` must keep its class AND its exact codepoint. A renumber or
  a dropped icon fails the build. Brand-new icons pass.
- **Geometry parity** (`compare-geometry.py`): a **required gate**. Every icon
  in `baseline-geometry.json` must keep its advance width and bounding box
  within tolerance (default ±2 em units). A reshaped existing icon fails.
  Brand-new icons pass and are added to the baseline on merge.
- **Artifact freshness** (`verify-artifacts.js`): rebuilds `.build/fonts/`,
  `.build/svg/`, and `.build/iconify/` and verifies the committed
  `css/scholaricons.css`, `css/scholaricons.min.css`, `fonts/*`, `icons/*`
  (ESM modules, TypeScript declarations, barrel), `sprite.svg`, and
  `iconify.json` are byte-for-byte in sync with them. Run
  `pnpm run build && pnpm run deploy` and commit the result with your PR.
- **Visual shape diff** (`visual-diff.py`): reports a median/p95 shape-diff
  summary and fails the build if any common glyph exceeds the 2% threshold.
  On PRs this summary is posted as a comment for reviewers.

## If a check fails on your PR

- **Codepoint failure**: you renumbered or dropped an existing icon. Restore
  the old icon / revert the renumber. Never force a new codepoint onto an icon
  that already shipped.
- **Geometry failure**: you reshaped an existing icon. If it was accidental,
  restore the SVG. If the redesign was **intentional**, you must consciously
  update the baseline and say so in the PR:

  ```sh
  pnpm run update-geometry-baseline
  ```

## Branch protection

The `Protect master` ruleset requires changes to land through a PR with the
`Build + codepoint + shape verification` status check passing. Generated
`css/`, `fonts/`, `icons/`, and `sprite.svg` artifacts are therefore promoted
locally before committing rather than pushed back to `master` by CI.