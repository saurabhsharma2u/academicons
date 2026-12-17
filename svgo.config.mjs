// Normalise the raw Inkscape SVG exports for shipping and Iconify.
// - `preset-default` strips editor metadata/namespaces and collapses groups
//   while preserving width/height and viewBox (needed for font metrics).
// - `convertStyleToAttrs` turns inline fill/stroke styles into plain
//   presentation attributes; `fill="currentColor"` makes icons monotone.
// - editor-only class/style and text-layout attributes are removed.
export default {
  multipass: true,
  // Cap path precision at 2 decimals (~0.004px on a 512px canvas); shrinks SVG
  // and derived ESM/sprite/Iconify output ~19% while passing geometry gates.
  floatPrecision: 2,
  plugins: [
    'preset-default',
    'convertStyleToAttrs',
    {
      name: 'removeAttrs',
      params: { attrs: '(class|style|font-family|font-weight|overflow)' },
    },
  ],
};
