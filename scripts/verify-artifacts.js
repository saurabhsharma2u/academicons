#!/usr/bin/env node
/**
 * Artifact freshness guard.
 *
 * Compares the freshly built output in .build/fonts/, .build/svg/, and
 * .build/iconify/ against the committed artifacts that actually ship to users:
 * css/, fonts/, icons/, sprite.svg, and iconify.json. Run `pnpm run build`
 * first. Exits non-zero on any byte-level drift, catching the case where CI
 * or a contributor forgot to promote regenerated assets.
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const builtDir = path.join(root, '.build', 'fonts');
const modernDir = path.join(root, '.build', 'svg');
const iconifyDir = path.join(root, '.build', 'iconify');
const fontsDir = path.join(root, 'fonts');
const cssDir = path.join(root, 'css');
const iconsDir = path.join(root, 'icons');
const spritePath = path.join(root, 'sprite.svg');
const iconifyPath = path.join(root, 'iconify.json');

const FONT_FORMATS = ['ttf', 'woff', 'woff2', 'eot', 'svg'];
const failures = [];

function compare(label, builtPath, committedPath, transform) {
  if (!fs.existsSync(builtPath)) {
    failures.push(`missing build output: ${path.relative(root, builtPath)}`);
    return;
  }
  if (!fs.existsSync(committedPath)) {
    failures.push(`missing committed file: ${path.relative(root, committedPath)}`);
    return;
  }
  let built = fs.readFileSync(builtPath);
  const committed = fs.readFileSync(committedPath);
  if (transform) built = Buffer.from(transform(built.toString('utf8')), 'utf8');
  if (!built.equals(committed)) {
    failures.push(`out of sync: ${label}`);
  }
}

for (const ext of FONT_FORMATS) {
  compare(
    `fonts/scholaricons.${ext}`,
    path.join(builtDir, `scholaricons.${ext}`),
    path.join(fontsDir, `scholaricons.${ext}`)
  );
}

for (const name of ['scholaricons.css', 'scholaricons.min.css']) {
  compare(
    `css/${name}`,
    path.join(builtDir, name),
    path.join(cssDir, name)
  );
}

// Modern SVG-first surface: exact file set + byte-for-byte content.
const builtIconsDir = path.join(modernDir, 'icons');
if (!fs.existsSync(builtIconsDir)) {
  failures.push('missing build output: .build/svg/icons');
} else if (!fs.existsSync(iconsDir)) {
  failures.push('missing committed directory: icons/');
} else {
  const listModernFiles = (dir) =>
    fs
      .readdirSync(dir)
      .filter((file) => file.endsWith('.mjs') || file.endsWith('.d.mts'))
      .sort();
  const builtFiles = listModernFiles(builtIconsDir);
  const committedFiles = listModernFiles(iconsDir);
  const builtSet = new Set(builtFiles);
  const committedSet = new Set(committedFiles);

  for (const file of builtFiles) {
    if (!committedSet.has(file)) {
      failures.push(`missing committed icon module: icons/${file}`);
      continue;
    }
    const built = fs.readFileSync(path.join(builtIconsDir, file));
    const committed = fs.readFileSync(path.join(iconsDir, file));
    if (!built.equals(committed)) {
      failures.push(`out of sync: icons/${file}`);
    }
  }
  for (const file of committedFiles) {
    if (!builtSet.has(file)) {
      failures.push(`stale committed icon module: icons/${file}`);
    }
  }
}

compare(
  'sprite.svg',
  path.join(modernDir, 'sprite.svg'),
  spritePath
);

compare(
  'iconify.json',
  path.join(iconifyDir, 'scholaricons.json'),
  iconifyPath
);

if (failures.length) {
  console.error('ARTIFACT FRESHNESS FAILED:');
  failures.forEach((f) => console.error(`  - ${f}`));
  console.error('\nRun `pnpm run build && pnpm run deploy` and commit the regenerated assets.');
  process.exit(1);
}

console.log('PASS: committed css/, fonts/, icons/, sprite.svg and iconify.json match the fresh build.');
