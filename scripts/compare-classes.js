#!/usr/bin/env node
/**
 * CODEPOINT / CLASS-LIST PARITY CHECK against the codepoints.json contract.
 *
 * The codepoints contract pins every existing icon's codepoint so the
 * fantasticon-based build cannot silently renumber glyphs. This script:
 *
 *   1. Reads codepoints.json  (name -> decimal codepoint)   -- the contract.
 *   2. Reads the freshly built CSS (default .build/fonts/scholaricons.css, but
 *      override with the SCHOLARICONS_BUILT_CSS env var).
 *   3. For EVERY name in the contract, asserts the built stylesheet still
 *      defines the same class at the SAME codepoint.
 *   4. Lists any newly added glyph classes (additions pass; they should be
 *      recorded in codepoints.json per CODEPOINTS.md).
 *   5. Reasserts the static structural classes from css/base.css are present.
 *
 * Exit code is 0 on PASS and non-zero on a BREAKING change, so CI can gate
 * on it. New classes/codepoints that are purely additive are NOT breaking.
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const builtCssPath = process.env.SCHOLARICONS_BUILT_CSS
  || path.join(root, '.build', 'fonts', 'scholaricons.css');
const codepoints = require(path.join(root, 'codepoints.json')); // name -> decimal
const baseCssPath = path.join(root, 'css', 'base.css');

let builtCss;
try {
  builtCss = fs.readFileSync(builtCssPath, 'utf8');
} catch (e) {
  console.error(`FATAL: cannot read built CSS at ${builtCssPath}.`);
  console.error('       Did the build run? (pnpm run build). Set SCHOLARICONS_BUILT_CSS to point at the assembled css.');
  process.exit(2);
}

// Map of glyph class name -> codepoint as declared in the built CSS.
const glyphMap = {};
const re = /^\.ai-([\w-]+):before\s*\{\s*content:\s*"\\([0-9a-fA-F]+)"/gm;
let m;
while ((m = re.exec(builtCss)) !== null) glyphMap[m[1]] = parseInt(m[2], 16);

// Registered structural classes that must survive (these are not glyphs).
const structural = {};

console.log('=== CONTRACT vs BUILT CSS (codepoints.json) ===');
console.log(`Contract icons : ${Object.keys(codepoints).length}`);
console.log(`Built glyphs   : ${Object.keys(glyphMap).length}`);

const errors = [];
const missing = [];
const mismatches = [];

for (const [name, expectedCp] of Object.entries(codepoints)) {
  if (!(name in glyphMap)) {
    missing.push(name);
    errors.push(`  MISSING class .ai-${name} (contract expects U+${expectedCp.toString(16).toUpperCase()})`);
  } else if (glyphMap[name] !== expectedCp) {
    mismatches.push(name);
    errors.push(
      `  CODEPOINT CHANGED .ai-${name}: contract U+${expectedCp.toString(16).toUpperCase()} ` +
      `vs built U+${glyphMap[name].toString(16).toUpperCase()}`
    );
  }
}

// Additions: built glyphs not present in the contract (new icons).
const additions = Object.keys(glyphMap).filter((name) => !(name in codepoints));

// Structural classes present in base.css must be reachable in the built css.
let baseCss = '';
try { baseCss = fs.readFileSync(baseCssPath, 'utf8'); } catch (e) { /* ignore */ }
const tokenRe = /^\.ai-([\w-]+)(?=[\s,{>])/gm;
let s;
while ((s = tokenRe.exec(baseCss)) !== null) structural[s[1]] = true;
const missingStructural = Object.keys(structural).filter((cls) => !builtCss.includes(`.ai-${cls}`));
missingStructural.forEach((cls) =>
  errors.push(`  MISSING structural class .ai-${cls} in built css`)
);

console.log(`\nBreakdown:
  - missing from build (regression) : ${missing.length}
  - codepoint changed (regression)  : ${mismatches.length}
  - new additions (OK)              : ${additions.length}
  - missing structural classes      : ${missingStructural.length}`);

if (additions.length) {
  console.log(`\nNEW / ADDED glyphs (recognized, not counted against you):`);
  additions.forEach((name) =>
    console.log(`  + .ai-${name} -> U+${glyphMap[name].toString(16).toUpperCase()}`)
  );
}

console.log('\n=== VERDICT ===');
if (errors.length === 0) {
  console.log('PASS: every icon in codepoints.json keeps its class AND codepoint in the built output.');
  if (additions.length) {
    console.log(`  (${additions.length} addition(s) present. If they are new icons, record them in codepoints.json per CODEPOINTS.md.)`);
  }
  process.exit(0);
} else {
  console.log('FAIL: this change would BREAK the codepoint contract. Details:');
  errors.forEach((e) => console.log(e));
  process.exit(1);
}