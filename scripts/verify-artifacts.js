#!/usr/bin/env node
/**
 * Artifact freshness guard.
 *
 * Compares the freshly built output in fonts-new/ against the committed
 * css/ and fonts/ artifacts that actually ship to users. Run `pnpm run build`
 * first. Exits non-zero on any byte-level drift, catching the case where CI
 * or a contributor forgot to promote regenerated assets.
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const builtDir = path.join(root, 'fonts-new');
const fontsDir = path.join(root, 'fonts');
const cssDir = path.join(root, 'css');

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

const rewriteFontsUrl = (css) => css.replace(/\.\.\/fonts-new\//g, '../fonts/');
for (const name of ['scholaricons.css', 'scholaricons.min.css']) {
  compare(
    `css/${name}`,
    path.join(builtDir, name),
    path.join(cssDir, name),
    rewriteFontsUrl
  );
}

if (failures.length) {
  console.error('ARTIFACT FRESHNESS FAILED:');
  failures.forEach((f) => console.error(`  - ${f}`));
  console.error('\nRun `pnpm run build && pnpm run deploy` and commit the regenerated assets.');
  process.exit(1);
}

console.log('PASS: committed css/ and fonts/ match the fresh build.');
