#!/usr/bin/env node
/**
 * Finalize the build output into the committed css/ and fonts/ locations.
 *
 * The fantasticon pipeline writes everything to fonts-new/ (an isolated dir
 * so the parallel migration never clobbered the real files). This script is
 * used by CI to promote the freshly built artifacts into the paths that are
 * actually committed and shipped:
 *
 *   fonts-new/scholaricons.{ttf,woff,woff2,eot,svg}   -> fonts/ (same names)
 *   fonts-new/scholaricons.css  (assembled + fonts-new/scholaricons.min.css)
 *     -> css/scholaricons.css / css/scholaricons.min.css
 *       with font URLs rewritten  ../fonts-new/  ->  ../fonts/
 *
 * It never runs a build itself -- callers run `pnpm run build` first, then
 * this script. Idempotent: safe to re-run, fails loudly if anything is off.
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const srcDir = path.join(root, 'fonts-new');
const fontsDir = path.join(root, 'fonts');
const cssDir = path.join(root, 'css');

const FORMATS = ['ttf', 'woff', 'woff2', 'eot', 'svg'];

const failures = [];

// 1) Promote each generated font format into fonts/.
for (const ext of FORMATS) {
  const from = path.join(srcDir, `scholaricons.${ext}`);
  const to = path.join(fontsDir, `scholaricons.${ext}`);
  if (!fs.existsSync(from)) {
    failures.push(`missing generated font: ${from}`);
    continue;
  }
  fs.copyFileSync(from, to);
  console.log(`Promoted fonts/scholaricons.${ext} (${fs.statSync(to).size} bytes)`);
}

// 2) Promote the assembled css (and minified variant), rewriting the font
//    url base from the parallel dir to the real shipped dir.
for (const [srcName, dstName] of [['scholaricons.css', 'scholaricons.css'], ['scholaricons.min.css', 'scholaricons.min.css']]) {
  const from = path.join(srcDir, srcName);
  const to = path.join(cssDir, dstName);
  if (!fs.existsSync(from)) {
    failures.push(`missing generated css: ${from}`);
    continue;
  }
  let css = fs.readFileSync(from, 'utf8');
  css = css.replace(/\.\.\/fonts-new\//g, '../fonts/');
  fs.writeFileSync(to, css);
  console.log(`Promoted css/${dstName} (${css.length} bytes, fonts url -> ../fonts/)`);
}

if (failures.length) {
  console.error('FINALIZE FAILED:');
  failures.forEach((f) => console.error('  - ' + f));
  process.exit(1);
}

// 3) Sanity: the promoted css must reference ../fonts/, not ../fonts-new/.
const finalCss = fs.readFileSync(path.join(cssDir, 'scholaricons.css'), 'utf8');
if (finalCss.includes('../fonts-new/')) {
  console.error('FINALIZE FAILED: css/scholaricons.css still references ../fonts-new/');
  process.exit(1);
}

console.log('\nFinalized. Ready to commit css/ and fonts/.');