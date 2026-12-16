#!/usr/bin/env python3
"""Generate baseline-geometry.json from the CURRENT built font.

The geometry baseline pins the advance widths and bounding boxes of every
icon in the codepoint contract (codepoints.json) as the trusted "correct"
state. compare-geometry.py fails a build if any EXISTING icon's geometry
drifts beyond tolerance, so an accidental SVG edit can no longer silently
shift icon metrics.

Run this ONLY when you are *deliberately* redesigning an icon (or adding a
new one) and want its new geometry to become the accepted baseline:
    pnpm run update-geometry-baseline

It rebuilds nothing itself -- run `pnpm run build` first, then this script.
"""
import json
import os
import sys

from fontTools.ttLib import TTFont
from fontTools.pens.boundsPen import ControlBoundsPen

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TTF = os.path.join(ROOT, '.build', 'fonts', 'scholaricons.ttf')
OUT = os.path.join(ROOT, 'baseline-geometry.json')
CODEPOINTS = os.path.join(ROOT, 'codepoints.json')


def main():
    contract = json.load(open(CODEPOINTS))
    f = TTFont(TTF)
    gs = f.getGlyphSet()
    hmtx = f['hmtx']

    baseline = {}
    missing = []
    for name in sorted(contract):
        if name not in gs:
            missing.append(name)
            continue
        pen = ControlBoundsPen(gs)
        gs[name].draw(pen)
        baseline[name] = {
            'adv': hmtx[name][0],
            'bounds': pen.bounds,  # (xMin, yMin, xMax, yMax) or None
        }

    if missing:
        print(f'ERROR: {len(missing)} contract icon(s) not present in {TTF}:')
        for m in missing:
            print(f'  - {m}')
        sys.exit(1)

    with open(OUT, 'w') as fh:
        json.dump(baseline, fh, indent=2, sort_keys=True)
        fh.write('\n')
    print(f'Wrote {OUT} with geometry for {len(baseline)} contract icons.')


if __name__ == '__main__':
    main()