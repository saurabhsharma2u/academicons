#!/usr/bin/env python3
"""Geometry parity GATE for the icon build.

FAILS (non-zero exit) if any EXISTING contract icon (one recorded in
baseline-geometry.json) has its advance width or bounding box drift beyond a
tolerance when rebuilt -- catching the same silent metric shifts that
stackoverflow/jstor once suffered. New icons not yet in the baseline pass
freely.

The baseline is regenerated on purpose via:
    pnpm run update-geometry-baseline
(only do that when a redesign is intentional). Tolerance is configurable via
the GEOMETRY_TOLERANCE env var (defaults to 2.0 em units).
"""
import json
import os
import sys

from fontTools.ttLib import TTFont
from fontTools.pens.boundsPen import ControlBoundsPen

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TTF = os.path.join(ROOT, '.build', 'fonts', 'scholaricons.ttf')
BASELINE = os.path.join(ROOT, 'baseline-geometry.json')
TOLERANCE = float(os.environ.get('GEOMETRY_TOLERANCE', '2.0'))  # em units


def metrics(f):
    hh = f['hhea']
    os2 = f['OS/2']
    return {
        'upm': f['head'].unitsPerEm,
        'ascent': hh.ascent,
        'descent': hh.descent,
        'lineGap': hh.lineGap,
        'typoAsc': os2.sTypoAscender,
        'typoDesc': os2.sTypoDescender,
        'winAscent': os2.usWinAscent,
        'winDescent': os2.usWinDescent,
    }


def built_geometry():
    f = TTFont(TTF)
    gs = f.getGlyphSet()
    hmtx = f['hmtx']
    out = {}
    for name in gs.keys():
        pen = ControlBoundsPen(gs)
        gs[name].draw(pen)
        out[name] = {
            'adv': hmtx[name][0],
            'bounds': pen.bounds,
        }
    return out, f


def delta(a, b):
    return [abs(x - y) for x, y in zip(a, b)]


def main():
    if not os.path.exists(BASELINE):
        print(f'FATAL: {BASELINE} not found. Run `pnpm run build && pnpm run update-geometry-baseline` to seed it.')
        sys.exit(2)

    baseline = json.load(open(BASELINE))
    built, fBuilt = built_geometry()

    metrics_new = metrics(fBuilt)

    print('=== FONT-LEVEL METRICS (informational) ===')
    for k, v in metrics_new.items():
        print(f'  {k:11} = {v}')

    print(f'\n=== GEOMETRY CONTRACT (baseline vs built, tolerance={TOLERANCE} em) ===')
    print(f'Baseline icons ({len(baseline)}):')
    print(f'Built glyphs  : {len(built)}')

    failures = []

    for name in sorted(baseline):
        base = baseline[name]
        if name not in built:
            failures.append((name, 'MISSING from built font', '', ''))
            continue
        cur = built[name]
        adv_ok = abs(base['adv'] - cur['adv']) <= TOLERANCE
        bo, bn = base['bounds'], cur['bounds']
        bounds_ok = True
        bounds_detail = ''
        if bo is None or bn is None:
            bounds_ok = (bo == bn)
            bounds_detail = f'empty-mismatch {bo} vs {bn}'
        elif max(delta(bo, bn)) > TOLERANCE:
            bounds_ok = False
            bounds_detail = f'({list(bo)}) -> ({list(bn)})'
        if adv_ok and bounds_ok:
            continue
        if not adv_ok:
            failures.append((name, 'ADVANCE-WIDTH', f'{base["adv"]}', f'{cur["adv"]}'))
        if not bounds_ok:
            failures.append((name, 'BOUNDS', bounds_detail, ''))
        # Aggregate per-icon (one failure line max to keep output readable)
        failures = [f for f in failures if f[0] != name]
        detail = []
        if not adv_ok:
            detail.append(f"adv {base['adv']}->{cur['adv']}")
        if not bounds_ok:
            detail.append(f"bounds {[bo] if bo is None else list(bo)}->{[bn] if bn is None else list(bn)}")
        failures.append((name, 'DRIFT', '; '.join(detail), ''))

    # New icons: in built but not contracted in the baseline. Skip fantasticon's
    # internal placeholder glyphs (glyph00000 etc.) which are not real icons.
    import re as _re
    PLACEHOLDER = _re.compile(r'^glyph\d+$')
    new_icons = [n for n in (set(built) - set(baseline)) if not PLACEHOLDER.match(n)]
    new_icons.sort()

    print(f'\nContract drift: {len(failures)}')
    for name, kind, a, b in failures:
        print(f'  ! {name:34} {kind:16} {a} {b}')

    print(f'\nNew (not yet in baseline, pass freely): {len(new_icons)}')
    if new_icons:
        for n in new_icons:
            print(f'  + {n}')
        print('  (intentional? snapshot them with `pnpm run update-geometry-baseline`.)')

    if failures:
        print('\n=== GEOMETRY VERDICT: FAIL ===')
        print('Existing icon geometry drifted past tolerance. This is a regression gate --')
        print('resolve by restoring the SVG, or if the change is deliberate, update the baseline')
        print('with `pnpm run update-geometry-baseline` AFTER confirming the redesign is intended.')
        sys.exit(1)

    print('\n=== GEOMETRY VERDICT: PASS ===')
    print('All existing contract icons keep their recorded advance widths and bounding boxes.')
    sys.exit(0)


if __name__ == '__main__':
    main()