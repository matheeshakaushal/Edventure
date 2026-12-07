"""edventure image tool for the admin (v1.18). Needs Pillow. Run with python3 -I.

Checks one uploaded photo and writes the files the site serves, following the rules in CLAUDE.md:
- a supplied JPEG or WebP is kept as supplied (never re-compressed); a PNG photo is converted once to WebP
  at quality 90, because a PNG photo is too heavy to serve. Smaller copies are made from it, never enlarged;
- hero images are at most 2,048 px wide, and existing hero images are never overwritten unless the owner
  confirmed it in the admin; Europe's hero images can never be replaced here;
- hero cut-outs must be transparent; their figures are made fully opaque (alpha 245 or more becomes 255).

Usage: python3 -I tools/images.py <kind> <uploaded file> <key> [number] [--replace]
Kinds: hero-landscape, hero-night, hero-students, page-header, page-night, glance-light, glance-dark, life-light, life-dark,
family-light, family-dark, menu-light, menu-dark, gallery, story-photo
Prints one line of JSON: {"ok": true, ...details} or {"ok": false, "error": "..."}; exit code 1 on error.
"""
import json
import os
import re
import sys

from PIL import Image, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = os.path.join(ROOT, 'assets')
MAX_BYTES = 25 * 1024 * 1024


def fail(msg):
    print(json.dumps({'ok': False, 'error': msg}))
    sys.exit(1)


def ratio_ok(w, h, target, tol=0.04):
    return abs(w / h - target) / target <= tol


def save_webp(im, path, width, quality=82):
    if im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im.save(path, 'WEBP', quality=quality, method=6)
    return im.size


def placeholder(im):
    """Five colour stops sampled top to bottom, like the hero's --scene-ph values."""
    small = im.convert('RGB').resize((1, 5), Image.BOX)
    stops = ['#%02x%02x%02x' % small.getpixel((0, y)) for y in range(5)]
    return f'linear-gradient(180deg,{stops[0]},{stops[1]} 25%,{stops[2]} 50%,{stops[3]} 75%,{stops[4]})'


def keep_or_convert(src, im, base, fmt):
    """The large file: as supplied for JPEG and WebP, converted once for PNG. Returns (file name, width)."""
    if fmt == 'JPEG':
        name = f'{base}-{im.width}w.jpg'
        with open(src, 'rb') as a, open(os.path.join(ASSETS, name), 'wb') as b:
            b.write(a.read())
    elif fmt == 'WEBP':
        name = f'{base}-{im.width}w.webp'
        with open(src, 'rb') as a, open(os.path.join(ASSETS, name), 'wb') as b:
            b.write(a.read())
    else:
        name = f'{base}-{im.width}w.webp'
        im.convert('RGB').save(os.path.join(ASSETS, name), 'WEBP', quality=90, method=6)
    return name, im.width


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    replace = '--replace' in sys.argv
    if len(args) < 3:
        fail('Usage: images.py <kind> <file> <key> [number]')
    kind, src, key = args[0], args[1], args[2]
    n = args[3] if len(args) > 3 else ''
    if not re.fullmatch(r'[a-z]{2,12}', key):
        fail('The web address name must be 2 to 12 lowercase letters.')
    if os.path.getsize(src) > MAX_BYTES:
        fail('This file is larger than 25 MB.')
    try:
        im = Image.open(src)
        im.verify()
        im = Image.open(src)
        im.load()
    except Exception:
        fail('This file is not a photo the site can use. Upload a JPEG, PNG or WebP.')
    fmt = im.format
    if fmt not in ('JPEG', 'PNG', 'WEBP'):
        fail('Upload a JPEG, PNG or WebP photo.')
    # A supplied file is kept exactly as supplied, so it must not need turning (browsers would turn it, but the
    # sizes would no longer match).
    rotated = im.getexif().get(0x0112, 1) not in (1, None)
    im = ImageOps.exif_transpose(im)
    if rotated and fmt != 'PNG':
        fmt = 'ROTATED'
    w, h = im.size
    out = {'ok': True, 'kind': kind, 'w': w, 'h': h, 'warnings': []}

    if kind in ('hero-landscape', 'hero-night', 'page-header', 'page-night'):
        base = {'hero-landscape': f'scene-{key}', 'hero-night': f'scene-{key}-night', 'page-header': f'page-{key}', 'page-night': f'page-{key}-night'}[kind]
        if kind not in ('page-header', 'page-night'):
            if key == 'europe':
                fail('Europe’s hero images are locked and cannot be replaced.')
            if os.path.exists(os.path.join(ASSETS, f'{base}-2048w.webp')) and not replace:
                fail('This destination already has hero images. Replacing them needs your confirmation in the admin.')
        if w < 2048:
            fail(f'The landscape is {w} px wide. It needs to be at least 2,048 px wide.')
        if not ratio_ok(w, h, 16 / 9, 0.06):
            out['warnings'].append(f'The landscape is {w} × {h}; 16:9 (for example 2752 × 1536) fits the hero best.')
        rgb = im.convert('RGB')
        big = save_webp(rgb, os.path.join(ASSETS, f'{base}-2048w.webp'), 2048)
        save_webp(rgb, os.path.join(ASSETS, f'{base}-1600w.webp'), 1600)
        out.update(file=base, w=big[0], h=big[1], placeholder=placeholder(rgb))
    elif kind == 'hero-students':
        base = f'students-{key}'
        if key == 'europe':
            fail('Europe’s hero images are locked and cannot be replaced.')
        if os.path.exists(os.path.join(ASSETS, f'{base}.webp')) and not replace:
            fail('This destination already has a student cut-out. Replacing it needs your confirmation in the admin.')
        if im.mode not in ('RGBA', 'LA', 'PA') and 'transparency' not in im.info:
            fail('The cut-out needs a transparent background (a PNG or WebP with the background removed).')
        rgba = im.convert('RGBA')
        alpha = rgba.getchannel('A')
        if alpha.getextrema()[0] > 10:
            fail('The cut-out has no transparent background. Remove the background first, then upload it again.')
        if w < 1536:
            fail(f'The cut-out is {w} px wide. It needs to be at least 1,536 px wide.')
        if not ratio_ok(w, h, 3 / 2):
            fail(f'The cut-out is {w} × {h}. It needs the 3:2 shape of the other hero cut-outs (for example 2592 × 1728).')
        rgba.putalpha(alpha.point(lambda v: 255 if v >= 245 else v))
        save_webp(rgba, os.path.join(ASSETS, f'{base}-1536w.webp'), 1536, 86)
        small = save_webp(rgba, os.path.join(ASSETS, f'{base}.webp'), 1296, 86)
        bbox = alpha.point(lambda v: 255 if v > 128 else 0).getbbox()
        out.update(file=base, w=small[0], h=small[1], large=1536, top=round(bbox[1] / h, 3) if bbox else None)
    elif re.fullmatch(r'(glance|life|family)-(light|dark)', kind or ''):
        # Section photos on a destination's page (v1.22: life and family as well as At a glance), 3:2, day and evening.
        part, theme = kind.split('-')
        slot_name = {'glance': 'At a glance', 'life': 'Student guide', 'family': 'For parents'}[part]
        base = {'glance': 'dest', 'life': 'life', 'family': 'family'}[part]
        os.makedirs(os.path.join(ASSETS, 'dest'), exist_ok=True)
        if w < 1600:
            fail(f'The photo is {w} px wide. It needs at least 2,000 px to look sharp across the section.')
        if w < 2000:
            out['warnings'].append(f'The photo is {w} px wide; 2,000 px or more looks sharper.')
        if not ratio_ok(w, h, 3 / 2, 0.06):
            out['warnings'].append(f'The photo is {w} × {h}; the {slot_name} slot is 3:2.')
        name, big = keep_or_convert(src, im, f'dest/{base}-{key}-{theme}', fmt)
        save_webp(im.convert('RGB'), os.path.join(ASSETS, f'dest/{base}-{key}-{theme}-960w.webp'), 960, 80)
        out.update(src=f'assets/{name}', small=f'assets/dest/{base}-{key}-{theme}-960w.webp', w=big, h=round(h * big / w))
    elif kind in ('menu-light', 'menu-dark'):
        # The Destinations menu's photo (decision 52): a student from the destination at its landmark, portrait 2:3,
        # by day and at night. Drawn about 230 x 350 px, so a 640 px copy serves most screens.
        theme = kind.split('-')[1]
        os.makedirs(os.path.join(ASSETS, 'dest'), exist_ok=True)
        if w < 768:
            fail(f'The photo is {w} px wide. It needs at least 1,024 px to look sharp in the menu.')
        if w < 1024:
            out['warnings'].append(f'The photo is {w} px wide; 1,024 px or more looks sharper.')
        if not ratio_ok(w, h, 2 / 3, 0.06):
            out['warnings'].append(f'The photo is {w} × {h}; the menu photo is portrait 2:3 (for example 1024 × 1536).')
        name, big = keep_or_convert(src, im, f'dest/menu-{key}-{theme}', fmt)
        save_webp(im.convert('RGB'), os.path.join(ASSETS, f'dest/menu-{key}-{theme}-640w.webp'), 640, 80)
        out.update(src=f'assets/{name}', small=f'assets/dest/menu-{key}-{theme}-640w.webp', w=big, h=round(h * big / w))
    elif kind == 'gallery':
        if n not in ('1', '2', '3'):
            fail('Campus photos are numbered 1 to 3.')
        if w < 1672:
            fail(f'The photo is {w} px wide. It needs at least 1,672 px (2,000 px looks sharper).')
        if not ratio_ok(w, h, 16 / 9, 0.06):
            out['warnings'].append(f'The photo is {w} × {h}; campus photos are 16:9.')
        name, big = keep_or_convert(src, im, f'lf-{key}-{n}', fmt)
        save_webp(im.convert('RGB'), os.path.join(ASSETS, f'lf-{key}-{n}.webp'), 828, 80)
        out.update(large=name, w=big, n=int(n))
    elif kind == 'story-photo':
        os.makedirs(os.path.join(ASSETS, 'stories'), exist_ok=True)
        if im.mode not in ('RGBA', 'LA', 'PA') and 'transparency' not in im.info:
            fail('A story photo is the student’s own head-and-shoulders cut-out with the background removed (a transparent PNG or WebP).')
        slug = re.sub(r'[^a-z0-9]+', '-', (n or 'student').lower()).strip('-') or 'student'
        name = f'stories/{key}-{slug}.webp'
        save_webp(im.convert('RGBA'), os.path.join(ASSETS, name), 800, 86)
        out.update(photo=f'assets/{name}')
    else:
        fail(f'Unknown kind {kind}.')
    print(json.dumps(out))


if __name__ == '__main__':
    main()
