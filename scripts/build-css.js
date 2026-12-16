#!/usr/bin/env node
/**
 * Assemble the final scholaricons.css:
 *
 *   [fantasticon @font-face block] + [css/base.css] + [fantasticon glyph rules]
 *
 * fantasticon writes .build/fonts/scholaricons.css containing the @font-face
 * block followed by the generated .ai-name:before glyph rules, separated
 * by a marker comment. This script splits on that marker so the static
 * structural classes in css/base.css can be inserted in between, and
 * writes the assembled file (plus a minified variant) back to .build/fonts/.
 *
 * The structural classes stay in css/base.css (checked in) so they survive
 * future rebuilds without being re-pasted by hand.
 */
const fs = require('fs');
const path = require('path');

const MARKER = '/* --- scholaricons: glyph rules (generated) --- */';

const root = path.join(__dirname, '..');
const generatedDir = path.join(root, '.build', 'fonts');
const baseCss = path.join(root, 'css', 'base.css');
const inCss = path.join(generatedDir, 'scholaricons.css');
const outCss = path.join(generatedDir, 'scholaricons.css');
const outCssMin = path.join(generatedDir, 'scholaricons.min.css');

const generated = fs.readFileSync(inCss, 'utf8');

const markerIdx = generated.indexOf(MARKER);
if (markerIdx === -1) {
  throw new Error(`Could not find glyph-rules marker "${MARKER}" in ${inCss}. Is the css template (.fantasticonrc.js templates.css) emitting it?`);
}

const prefix = generated.slice(0, markerIdx).trimEnd() + '\n';
const glyphRules = generated.slice(markerIdx).trimStart();

const structural = fs.readFileSync(baseCss, 'utf8').trim() + '\n';

const assembled = prefix + '\n' + structural + '\n' + glyphRules + '\n';

fs.writeFileSync(outCss, assembled);

// Lightweight minified variant (no AST, comments + whitespace collapsed).
const min = assembled
  .replace(/\/\*[\s\S]*?\*\//g, '')          // strip comments
  .replace(/\s*([{}:;,])\s*/g, '$1')          // tighten around punctuation
  .replace(/;\}/g, '}')                        // drop final semicolons
  .replace(/\s{2,}/g, ' ')
  .trim()
  .replace(/\}/g, '}\n');

fs.writeFileSync(outCssMin, min);

console.log(`Assembled ${outCss}`);
console.log(`Assembled ${outCssMin} `);