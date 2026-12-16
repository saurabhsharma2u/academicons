# Codepoint Allocation

ScholarIcons assigns each icon a **permanent** Unicode codepoint inside the
Private Use Area (PUA). Codepoints are allocated in one of two ranges:

| Range | Purpose | Status |
|-------|---------|--------|
| `U+E900` – `U+E9FE` | All icons shipped by Academicons 1.9.x (legacy) | **Frozen** — never reuse or renumber |
| `U+F100` + | Newly added icons | Unassigned, allocated upward from `U+F100` |

## Rules

1. **Never change or remove** an existing icon's codepoint. These are part of
   the public API (`css/scholaricons.css` sets `content: "...\\e9xx"`) and apps
   depend on them. Treat the legacy `U+E900–U+E9FE` range as permanently
   reserved.

2. **New icons must not reuse** any codepoint, legacy or newly allocated.

3. **New icons get the next free codepoint starting at `U+F100`**, allocated
   upward. New codepoints are assigned automatically by the build (via the
   `codepoints` pinning in `.fantasticonrc.js`), starting just after the
   current high-water mark.

## Current high-water mark

The highest codepoint allocated so far is **`U+F112`** *(decimal 61714)*,
assigned to the new icons added after the fantasticon pipeline migration:

| Icon class | Codepoint |
|------------|-----------|
| `ai-preregistered-de-plus-square` | `U+F101` |
| `ai-preregistered-de-plus`        | `U+F102` |
| `ai-preregistered-de-square`      | `U+F103` |
| `ai-preregistered-de-tc-plus-square` | `U+F104` |
| `ai-preregistered-de-tc-plus`     | `U+F105` |
| `ai-preregistered-de-tc-square`   | `U+F106` |
| `ai-preregistered-de-tc`          | `U+F107` |
| `ai-preregistered-de`             | `U+F108` |
| `ai-preregistered-tc-plus-square` | `U+F109` |
| `ai-preregistered-tc-plus`        | `U+F10A` |
| `ai-preregistered-tc-square`      | `U+F10B` |
| `ai-preregistered-tc`             | `U+F10C` |
| `ai-software-heritage`            | `U+F10D` |
| `ai-software-heritage-square`     | `U+F10E` |
| `ai-openalex`                     | `U+F10F` |
| `ai-openalex-square`              | `U+F110` |
| `ai-wikidata`                     | `U+F111` |
| `ai-wikidata-square`              | `U+F112` |

The next free codepoint for the **first** new icon added after this document
is **`U+F113`**.

## Contributing a new icon

1. Drop the monochrome SVG into `svg/` (name it `<icon>.svg`, and
   `<icon>-square.svg` for the square variant, matching the existing pairings).
2. Run `pnpm run build` — the new icon is added to the font, its
   `content`/`.ai-<icon>` rule is emitted into the assembled CSS, and it
   receives the next free codepoint (`U+F113` and up).
3. Update the high-water-mark table above so the next contributor knows where
   to continue.

## What CI checks (GitHub Actions)

The `build-icons.yml` workflow runs on any PR/push touching `svg/**`,
`css/base.css`, `templates/**`, `.fantasticonrc.js`, or `codepoints.json`:

- **Codepoint / class parity** (`scripts/compare-classes.js`): rebuilds the font + CSS
  and asserts every icon recorded in `codepoints.json` still exists at the
  **exact same codepoint**. This is the gate that stops a silent renumber —
  exiting non-zero on a breaking change. Adding a brand-new icon that gets a
  fresh codepoint is allowed (additions pass).
- **Geometry parity** (`scripts/compare-geometry.py`): a **required gate**.
  Every icon in `baseline-geometry.json` must keep its advance width and
  bounding box within tolerance (default ±2 em units); a reshaped existing
  icon fails the build. Brand-new icons pass freely and are snapshotted on
  merge via `pnpm run update-geometry-baseline`.
- **Artifact freshness** (`scripts/verify-artifacts.js`): rebuilds `.build/fonts/`,
  `.build/svg/`, and `.build/iconify/` and asserts the committed
  `css/scholaricons.css`, `css/scholaricons.min.css`, `fonts/*`, `icons/*`,
  `sprite.svg`, and `iconify.json` match byte-for-byte. PRs must run
  `pnpm run build && pnpm run deploy` and commit regenerated artifacts with
  their source changes.
- **Visual shape diff** (`scripts/visual-diff.py`): renders every common glyph and
  outputs a **median / p95 shape-diff summary** plus any glyph over the 2%
  pixel-diff threshold. Exits non-zero if any common glyph exceeds the
  threshold; on PRs the summary is posted as a comment.
- **On `master`**: if all checks pass, the docs site is deployed to the
  `gh-pages` branch. Generated `css/`, `fonts/`, `icons/`, `sprite.svg`, and
  `iconify.json` are already committed in the PR that changed the sources.

## If the codepoint-parity check fails on your PR

A red `compare-classes.js` means the build **reassigned or dropped** an icon
that already exists — never ignore it. Resume it only by restoring parity:

1. Read the failure output. It names each `MISSING` (class disappeared) or
   `CODEPOINT CHANGED` (renumbered) icon.
2. If you have a new icon that bumped into an existing codepoint, **free its
   slot**: allocate it the next free codepoint (`U+F113` and up) by
   re-accounting in `codepoints.json` / the CODEPOINTS table, then rebuild.
3. If an existing icon was accidentally deleted or its SVG edited, restore it
   and rebuild.
4. Re-run `pnpm run build` locally, then `node scripts/compare-classes.js` until it
   prints `PASS` before pushing.
5. Never force a new codepoint onto an icon that shipped before — that is the
   exact regression this pipeline exists to prevent.