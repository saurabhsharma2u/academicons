# Academicons

Academicons is a specialist icon font for academics. It contains icons for websites and organisations related to academia that are often missing from mainstream font packages. It can be used by itself, but its primary purpose is to be used as a supplementary package alongside a larger icon set.

> **Thank you, [James Walsh](https://github.com/jpswalsh), for creating the original [Academicons](https://github.com/jpswalsh/academicons) project.** This repository builds on his work with a modernised build pipeline and continued icon contributions.

## Installation

### pnpm

```sh
pnpm add academicons
```

### Manual

Copy the `css/` and `fonts/` directories into your project and link the stylesheet:

```html
<link rel="stylesheet" href="/path/to/css/academicons.min.css"/>
```

## Usage

Use the `ai` prefix instead of `fa`:

```html
<i class="ai ai-google-scholar"></i>
<i class="ai ai-google-scholar-square"></i>
<i class="ai ai-orcid"></i>
<i class="ai ai-arxiv"></i>
```

Each icon also has a `-square` variant.

## Requesting new icons

New icons can be requested by [creating an issue](https://github.com/saurabhsharma2u/academicons/issues). Please ensure:

- The organisation already uses a logo/icon of appropriate (roughly square) dimensions.
- A vector file (SVG, EPS, AI) or high-resolution raster image can be provided.
- The icon can be reduced to monochrome.

See [CONTRIBUTING.md](CONTRIBUTING.md) for the full contribution workflow.

## Building from source

```sh
pnpm install
pnpm run build
```

This generates the font files in `fonts/` and the stylesheet in `css/academicons.css`. See [CONTRIBUTING.md](CONTRIBUTING.md) and [CODEPOINTS.md](CODEPOINTS.md) for details on the build pipeline and codepoint allocation.

## License

- The Academicons font is licensed under the [SIL OFL 1.1](http://scripts.sil.org/OFL)
- CSS, LESS, and SASS files are licensed under the [MIT License](http://opensource.org/licenses/mit-license.html)
- Documentation is licensed under the [CC BY 3.0 License](http://creativecommons.org/licenses/by/3.0/)

## Sponsor

If you find Academicons useful, consider [sponsoring its development](https://github.com/sponsors/saurabhsharma2u).

## Credits

**Original project by** [James Walsh](https://github.com/jpswalsh) — [original website](https://jpswalsh.github.io/academicons/)

All product names, logos, and brands are the property of their respective owners. Use of these names, logos, and brands does not imply endorsement.
