#!/usr/bin/env python3
import os
import sys
from PIL import Image, ImageFont, ImageDraw, ImageChops

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONTS_OLD = os.path.join(ROOT, 'fonts', 'scholaricons.ttf')
FONTS_NEW = os.path.join(ROOT, '.build', 'fonts', 'scholaricons.ttf')

SIZE = 256          # em-to-px scale factor (512em * 0.5 = 256px)
CW, CH = SIZE * 2, SIZE * 2  # roomy canvas

def render_glyphs(ttf_path, cmap):
    font = ImageFont.truetype(ttf_path, size=SIZE)
    out = {}
    for unicode_val, glyph_name in (cmap or {}).items():
        img = Image.new('L', (CW, CH), 0)
        d = ImageDraw.Draw(img)
        d.text((0, 0), chr(unicode_val), font=font, fill=255)
        out[unicode_val] = img
    return out, font

def percentile_sorted(vals, p):
    if not vals:
        return 0.0
    k = (len(vals) - 1) * p
    lo = int(k)
    hi = min(lo + 1, len(vals) - 1)
    frac = k - lo
    return vals[lo] * (1 - frac) + vals[hi] * frac

def main():
    from fontTools.ttLib import TTFont
    cmap_new = {cp: n for cp, n in TTFont(FONTS_NEW).getBestCmap().items()}
    cmap_old = {cp: n for cp, n in TTFont(FONTS_OLD).getBestCmap().items()}

    old_imgs, _ = render_glyphs(FONTS_OLD, cmap_old)
    new_imgs, _ = render_glyphs(FONTS_NEW, cmap_new)

    common = set(old_imgs) & set(new_imgs)
    print(f"Rendered {len(old_imgs)} glyphs old, {len(new_imgs)} new, {len(common)} common.")

    THRESH = 0.02
    ratios = []
    flags = []
    for cp in sorted(common):
        o = old_imgs[cp].getbbox()
        n = new_imgs[cp].getbbox()
        name = cmap_new.get(cp, hex(cp))
        if o is None or n is None:
            flags.append((cp, name, 'missing', None)); continue
        side = 128
        mo = old_imgs[cp].crop(o).resize((side, side), Image.LANCZOS)
        mn = new_imgs[cp].crop(n).resize((side, side), Image.LANCZOS)
        ao = mo.point(lambda p: 1 if p > 40 else 0)
        an = mn.point(lambda p: 1 if p > 40 else 0)
        diff = ImageChops.difference(ao, an)
        total = side * side
        differing = sum(diff.histogram()[1:])
        ratio = differing / total
        ratios.append(ratio)
        if ratio > THRESH:
            flags.append((cp, name, f'{ratio:.3f}', None))

    ratios.sort()
    median = percentile_sorted(ratios, 0.50)
    p95 = percentile_sorted(ratios, 0.95)
    print(f"\nShape-diff summary over {len(ratios)} common glyphs:")
    print(f"  median = {median:.4f}   p95 = {p95:.4f}   max = {ratios[-1] if ratios else 0:.4f}   (threshold={THRESH})")

    flags.sort(key=lambda t: -float(t[2]) if t[2] and t[2].replace('.','').isdigit() else 0)
    print(f"\nGlyphs with visual pixel-diff ratio > {THRESH} ({len(flags)}):")
    for cp, name, v, _ in flags:
        print(f"  {name:35} U+{cp:04X}  diff={v}")

    if not flags:
        print("  (none above threshold)")
    else:
        sys.exit(1)

main()