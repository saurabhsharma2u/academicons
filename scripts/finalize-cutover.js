#!/usr/bin/env node
/**
 * Finalize the build output into the committed css/, fonts/, icons/ and
 * sprite.svg locations.
 *
 * The build pipeline writes everything to staging dirs (.build/fonts/ and
 * .build/svg/). This script promotes the freshly built artifacts into the
 * paths that are actually committed and shipped:
 *
 *   .build/fonts/scholaricons.{ttf,woff,woff2,eot,svg}   -> fonts/ (same names)
 *   .build/fonts/scholaricons.css  (+ scholaricons.min.css)
 *     -> css/scholaricons.css / css/scholaricons.min.css
 *   .build/svg/icons/*.mjs  -> icons/ (ESM modules + index.mjs + declarations)
 *   .build/svg/sprite.svg   -> sprite.svg
 *   .build/iconify/scholaricons.json -> iconify.json
 *
 * It never runs a build itself -- callers run `pnpm run build` first, then
 * this script. Idempotent: safe to re-run, fails loudly if anything is off.
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const srcDir = path.join(root, '.build', 'fonts');
const fontsDir = path.join(root, 'fonts');
const cssDir = path.join(root, 'css');
const modernSrcDir = path.join(root, '.build', 'svg');
const iconifySrcDir = path.join(root, '.build', 'iconify');
const iconsDir = path.join(root, 'icons');
const spritePath = path.join(root, 'sprite.svg');
const iconifyPath = path.join(root, 'iconify.json');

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

// 2) Promote the assembled css (and minified variant). The generated CSS
//    already references ../fonts/ (the shipped path), so no rewriting needed.
for (const name of ['scholaricons.css', 'scholaricons.min.css']) {
  const from = path.join(srcDir, name);
  const to = path.join(cssDir, name);
  if (!fs.existsSync(from)) {
    failures.push(`missing generated css: ${from}`);
    continue;
  }
  const css = fs.readFileSync(from, 'utf8');
  fs.writeFileSync(to, css);
  console.log(`Promoted css/${name} (${css.length} bytes)`);
}

// 3) Promote the generated modern SVG-first surface: ESM icon modules + sprite.
const modernIconsSrc = path.join(modernSrcDir, 'icons');
if (!fs.existsSync(modernIconsSrc)) {
  failures.push(`missing generated modern icons: ${modernIconsSrc}`);
} else {
  fs.rmSync(iconsDir, { recursive: true, force: true });
  fs.cpSync(modernIconsSrc, iconsDir, { recursive: true });
  const count = fs.readdirSync(iconsDir).filter((file) => file.endsWith('.mjs')).length - 1;
  console.log(`Promoted icons/ (${count} icon modules + index + declarations)`);
}

const modernSpriteSrc = path.join(modernSrcDir, 'sprite.svg');
if (!fs.existsSync(modernSpriteSrc)) {
  failures.push(`missing generated sprite: ${modernSpriteSrc}`);
} else {
  fs.copyFileSync(modernSpriteSrc, spritePath);
  console.log(`Promoted sprite.svg (${fs.statSync(spritePath).size} bytes)`);
}

// 4) Promote the generated Iconify JSON collection.
const iconifySrc = path.join(iconifySrcDir, 'scholaricons.json');
if (!fs.existsSync(iconifySrc)) {
  failures.push(`missing generated iconify collection: ${iconifySrc}`);
} else {
  fs.copyFileSync(iconifySrc, iconifyPath);
  console.log(`Promoted iconify.json (${fs.statSync(iconifyPath).size} bytes)`);
}

if (failures.length) {
  console.error('FINALIZE FAILED:');
  failures.forEach((f) => console.error('  - ' + f));
  process.exit(1);
}

// 4) Sanity: the promoted css must reference ../fonts/ (not a staging path).
const finalCss = fs.readFileSync(path.join(cssDir, 'scholaricons.css'), 'utf8');
if (!finalCss.includes('../fonts/') || finalCss.includes('.build/')) {
  console.error('FINALIZE FAILED: css/scholaricons.css must reference ../fonts/, not a staging path');
  process.exit(1);
}

console.log('\nFinalized. Ready to commit css/, fonts/, icons/, sprite.svg and iconify.json.');