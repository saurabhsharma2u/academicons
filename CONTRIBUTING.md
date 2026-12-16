# Contributing to Academicons

## How to add a new icon

1. Add a monochrome SVG to [`svg/`](svg/) named `<icon>.svg` (and
   `<icon>-square.svg` for the square variant, matching existing pairings).
2. Build locally:

   ```sh
   pnpm install        # pinned pnpm via corepack; reads pnpm-lock.yaml
   pnpm run build
   ```

   The new icon is compiled into the font, its `.ai-<icon>` rule is emitted
   into `css/academicons.css`, and it receives the next free codepoint
   (`U+F113` and up — see [`CODEPOINTS.md`](CODEPOINTS.md)).
   Promote the build into the committed `fonts/` and `css/` paths with
   `node scripts/finalize-cutover.js` (or `pnpm run deploy`).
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
   node scripts/compare-classes.js
   python3 scripts/compare-geometry.py
   python3 scripts/visual-diff.py
   ```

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
- **Visual shape diff** (`visual-diff.py`): reports a median/p95 shape-diff
  summary and fails the build if any common glyph exceeds the 2% threshold.
  On PRs this summary is posted as a comment for reviewers.
- **On `master`**: if all checks pass, the regenerated `css/academicons.css`,
  `css/academicons.min.css`, and `fonts/*` are committed back automatically
  (`finalize-cutover.js` rewrites font URLs `../fonts-new/` → `../fonts/`).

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

The `verify` job is intended to be a **required status check** on `master`, so
a PR with a failing `compare-classes.js` or `compare-geometry.py` cannot be
merged through the GitHub UI.

> Note: required-check enforcement requires **GitHub Pro** or a **public**
> repository. If branch protection is ever reconfigured on this repo, re-add
> the `verify` job as a required status check on `master` — it is the thing
> that makes the icon pipeline a real gate rather than an advisory report.