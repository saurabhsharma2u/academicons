# ScholarIcons

ScholarIcons is a specialist icon font for academics. It contains icons for websites and organisations related to academia that are often missing from mainstream font packages. It can be used by itself, but its primary purpose is to be used as a supplementary package alongside a larger icon set.

ScholarIcons is a maintained fork of the [Academicons](https://github.com/jpswalsh/academicons) project (inactive since Sept 2025), with a modernised build pipeline and continued icon contributions.

> **Package name:** this project is published to npm as [`@scholaricons/icons`](https://www.npmjs.com/package/@scholaricons/icons). The original `academicons` npm name remains with the upstream project (last published as `1.9.5`).

> **Credit:** thank you, [James Walsh](https://github.com/jpswalsh) and [Katja Bercic](https://github.com/katjabercic), for creating the original [Academicons](https://github.com/jpswalsh/academicons) project. The original font reserves the name "Academicons"; this fork is renamed ScholarIcons and does not use that reserved name.

## Installation

### pnpm

```sh
pnpm add @scholaricons/icons
```

### Manual

Copy the `css/` and `fonts/` directories into your project and link the stylesheet:

```html
<link rel="stylesheet" href="/path/to/css/scholaricons.min.css"/>
```

## Usage

ScholarIcons ships a **SVG-first API** alongside the original font/CSS package.
Every icon is generated from the same source (`svg/*.svg` + `codepoints.json`)
into per-icon ESM modules, a tree-shakable barrel, a symbol sprite, and the
legacy font/CSS:

### Font / CSS (legacy-compatible)

Use the `ai` prefix instead of `fa` (the prefix is retained for compatibility
with existing Academicons markup):

```html
<i class="ai ai-google-scholar"></i>
<i class="ai ai-google-scholar-square"></i>
<i class="ai ai-orcid"></i>
<i class="ai ai-arxiv"></i>
```

Each icon also has a `-square` variant.

### Per-icon ESM (recommended for bundlers)

Import only the icons you use — each module default-exports the SVG string and
also exposes `name`, `className`, and `codepoint`. The package declares
`sideEffects` only for `.css`/`.svg` files, so unused icons tree-shake away.

```js
import orcidSvg, { name, className, codepoint } from '@scholaricons/icons/orcid';
// or from the barrel (still tree-shakable with a modern bundler):
import { orcid, googleScholar } from '@scholaricons/icons/icons';

document.querySelector('#orcid').innerHTML = orcidSvg;
```

TypeScript declarations ship alongside every module.

### Raw SVG / sprite

Raw SVGs are available under `@scholaricons/icons/svg/<name>.svg`, and `sprite.svg`
contains every icon as a `<symbol id="ai-<name>">`:

```html
<svg aria-hidden="true" width="24" height="24">
  <use href="/path/to/sprite.svg#ai-orcid"></use>
</svg>
```

### Iconify JSON

An Iconify JSON collection (`iconify.json`) is shipped with prefix
`scholaricons` for UnoCSS, Tailwind, and Iconify utilities:

```js
import scholaricons from '@scholaricons/icons/iconify.json' with { type: 'json' };
```

All generated surfaces (`css/`, `fonts/`, `icons/`, `sprite.svg`, `iconify.json`)
are committed and verified against a fresh build in CI.

## Requesting new icons

New icons can be requested by [creating an issue](https://github.com/saurabhsharma2u/scholaricons/issues). Please ensure:

- The organisation already uses a logo/icon of appropriate (roughly square) dimensions.
- A vector file (SVG, EPS, AI) or high-resolution raster image can be provided.
- The icon can be reduced to monochrome.

See [CONTRIBUTING.md](CONTRIBUTING.md) for the full contribution workflow.

## Building from source

```sh
pnpm install
pnpm run optimize:svg
pnpm run build
node scripts/finalize-cutover.js   # pnpm run deploy
```

The build compiles the font/CSS into `.build/fonts/`, the modern SVG-first
surface into `.build/svg/`, and the Iconify collection into `.build/iconify/`.
`node scripts/finalize-cutover.js` (or `pnpm run deploy`) promotes them into
the committed `fonts/`, `css/`, `icons/`, `sprite.svg`, and `iconify.json`
paths that the package ships. `pnpm run verify` confirms all committed
artifacts match a fresh build. See [CONTRIBUTING.md](CONTRIBUTING.md) and
[CODEPOINTS.md](CODEPOINTS.md) for details on the build pipeline and codepoint
allocation.

## License

- The ScholarIcons font is licensed under the [SIL OFL 1.1](LICENSE). It is a modified version of Academicons; the original font's Reserved Font Name is "Academicons".
- CSS, LESS, and SASS files are licensed under the [MIT License](http://opensource.org/licenses/mit-license.html)
- Documentation is licensed under the [CC BY 3.0 License](http://creativecommons.org/licenses/by/3.0/)

## Sponsor

If you find ScholarIcons useful, consider [sponsoring its development](https://github.com/sponsors/saurabhsharma2u).

## Credits

**Original project by** [James Walsh](https://github.com/jpswalsh) and [Katja Bercic](https://github.com/katjabercic) — [original website](https://jpswalsh.github.io/academicons/)

All product names, logos, and brands are the property of their respective owners. Use of these names, logos, and brands does not imply endorsement.
