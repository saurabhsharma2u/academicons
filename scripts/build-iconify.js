#!/usr/bin/env node
/**
 * Generate the Iconify JSON collection from the single icon source:
 *
 *   svg/*.svg + codepoints.json
 *     -> .build/iconify/scholaricons.json   (IconifyJSON collection)
 *
 * The collection uses the `scholaricons` prefix and can be consumed as a
 * custom Iconify collection (UnoCSS, Tailwind, Iconify utilities, etc.) until
 * it is accepted into the official Iconify registry. The generated file is
 * staged in .build/iconify/ (gitignored) and promoted into the committed
 * iconify.json path by scripts/finalize-cutover.js.
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const svgDir = path.join(root, 'svg');
const codepoints = require(path.join(root, 'codepoints.json'));
const pkg = require(path.join(root, 'package.json'));
const outDir = path.join(root, '.build', 'iconify');

const PREFIX = 'scholaricons';
const ICON_NAME_RE = /^[a-z0-9-]+$/;
const SAMPLE_ICONS = ['orcid', 'google-scholar', 'open-access', 'zenodo', 'arxiv'];

function parseSvg(name, raw) {
  const source = raw.trim();
  const match = source.match(/^<svg\b([^>]*)>([\s\S]*?)<\/svg>$/);
  if (!match) {
    throw new Error(`svg/${name}.svg does not have a single <svg> root element`);
  }

  const viewBoxMatch = match[1].match(/\bviewBox="([^"]+)"/);
  if (!viewBoxMatch) {
    throw new Error(`svg/${name}.svg is missing a viewBox attribute`);
  }
  const parts = viewBoxMatch[1].trim().split(/\s+/).map(Number);
  if (parts.length !== 4 || parts.some((n) => !Number.isFinite(n))) {
    throw new Error(`svg/${name}.svg has an invalid viewBox: ${viewBoxMatch[1]}`);
  }
  const [left, top, width, height] = parts;
  if (left !== 0 || top !== 0) {
    throw new Error(`svg/${name}.svg viewBox must start at 0 0, got ${left} ${top}`);
  }
  if (width <= 0 || height <= 0) {
    throw new Error(`svg/${name}.svg has non-positive dimensions: ${width}x${height}`);
  }

  // Iconify bodies contain only the drawable inner markup; drop <title>.
  const body = match[2].replace(/<title\b[^>]*>[\s\S]*?<\/title>/gi, '').trim();
  if (!body) {
    throw new Error(`svg/${name}.svg has an empty body after removing <title>`);
  }
  if (/<script\b/i.test(body) || /\son[a-z]+\s*=/i.test(body)) {
    throw new Error(`svg/${name}.svg contains disallowed script/event content`);
  }

  return { body, width, height };
}

const svgFiles = fs.readdirSync(svgDir).filter((file) => file.endsWith('.svg')).sort();
const svgNames = svgFiles.map((file) => file.slice(0, -'.svg'.length));
const codepointNames = Object.keys(codepoints).sort();

const missingSvgs = codepointNames.filter((name) => !svgNames.includes(name));
const missingCodepoints = svgNames.filter((name) => !(name in codepoints));
if (missingSvgs.length || missingCodepoints.length) {
  const errors = [];
  if (missingSvgs.length) errors.push(`missing svg files for codepoints: ${missingSvgs.join(', ')}`);
  if (missingCodepoints.length) errors.push(`svg files missing from codepoints.json: ${missingCodepoints.join(', ')}`);
  throw new Error(errors.join('; '));
}

for (const name of svgNames) {
  if (!ICON_NAME_RE.test(name)) {
    throw new Error(`icon name "${name}" must match ${ICON_NAME_RE}`);
  }
}

const missingSamples = SAMPLE_ICONS.filter((name) => !(name in codepoints));
if (missingSamples.length) {
  throw new Error(`sample icons missing from codepoints.json: ${missingSamples.join(', ')}`);
}

const icons = {};
for (const name of svgNames) {
  const raw = fs.readFileSync(path.join(svgDir, `${name}.svg`), 'utf8');
  const { body, width, height } = parseSvg(name, raw);
  icons[name] = { body, width, height };
}

const collection = {
  prefix: PREFIX,
  info: {
    name: 'ScholarIcons',
    total: svgNames.length,
    version: pkg.version,
    author: {
      name: 'Saurabh Sharma',
      url: 'https://github.com/saurabhsharma2u/scholaricons',
    },
    license: {
      title: 'SIL Open Font License 1.1',
      spdx: 'OFL-1.1',
      url: 'https://openfontlicense.org',
    },
    samples: SAMPLE_ICONS,
    tags: ['academic', 'research', 'publishing', 'science', 'scholar'],
    palette: false,
  },
  icons,
};

if (Object.keys(icons).length !== Object.keys(codepoints).length) {
  throw new Error(
    `icon count mismatch: ${Object.keys(icons).length} icons vs ${Object.keys(codepoints).length} codepoints`
  );
}

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });
const outPath = path.join(outDir, 'scholaricons.json');
fs.writeFileSync(outPath, JSON.stringify(collection, null, 2) + '\n');

console.log(
  `Generated .build/iconify/scholaricons.json (${Object.keys(icons).length} icons, prefix "${PREFIX}")`
);
