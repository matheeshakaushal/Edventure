"""Build the section background slots in assets/bg/ from the current content photos.

These files are stand-ins. Each slot has a matching prompt in docs/image-prompts.md;
when a new image is ready, save it over the slot file with the same name and size.

Run: python3 tools/make-bg.py           builds only the slots that are missing
     python3 tools/make-bg.py --force   rebuilds every slot (replaces new images too)
"""
from pathlib import Path
from PIL import Image, ImageFilter
import numpy as np
import sys

A = Path(__file__).resolve().parent.parent / 'assets'
OUT = A / 'bg'
OUT.mkdir(exist_ok=True)

# slot name: (source file, target width, optional crop box as fractions l,t,r,b)
SLOTS = {
    'why-light':          ('cm-arrival.webp', 1672, None),
    'why-dark':           ('cm-uk-2.webp',    1656, None),
    'path-school-light':  ('lf-au-3.webp',    1656, None),
    'path-school-dark':   ('cm-au-1.webp',    1656, None),
    'path-graduate-light':('lf-nz-2.webp',    1656, None),
    'path-graduate-dark': ('cm-nz-1.webp',    1656, None),
    'path-working-light': ('lf-ca-3.webp',    1656, None),
    'path-working-dark':  ('cm-ca-3.webp',    1656, None),
    'parents-light':      ('cm-library.webp', 1152, None),
    'parents-dark':       ('cm-nz-2.webp',    1656, None),
    'book':               ('scene-europe-night.webp', 1600, (0.2, 0.12, 1.0, 1.0)),
}


def grain(img, amount=3.0, seed=7):
    """Add fine luminance grain so enlarged photos keep some texture."""
    rng = np.random.default_rng(seed)
    arr = np.asarray(img, dtype=np.float32)
    noise = rng.normal(0, amount, arr.shape[:2])[..., None]
    return Image.fromarray(np.clip(arr + noise, 0, 255).astype(np.uint8))


FORCE = '--force' in sys.argv

for name, (src, width, crop) in SLOTS.items():
    if (OUT / f'{name}.webp').exists() and not FORCE:
        print(name, 'kept (exists)')
        continue
    im = Image.open(A / src).convert('RGB')
    if crop:
        w, h = im.size
        im = im.crop((int(crop[0] * w), int(crop[1] * h), int(crop[2] * w), int(crop[3] * h)))
    scale = width / im.width
    if scale > 1.01:
        im = im.resize((width, round(im.height * scale)), Image.LANCZOS)
        im = im.filter(ImageFilter.UnsharpMask(radius=1.6, percent=55, threshold=2))
        im = grain(im)
    elif scale < 0.99:
        im = im.resize((width, round(im.height * scale)), Image.LANCZOS)
    # The booking background sits under a dark scrim, so it can be compressed harder.
    im.save(OUT / f'{name}.webp', 'WEBP', quality=64 if name == 'book' else 80, method=6)
    print(name, im.size, (OUT / f'{name}.webp').stat().st_size // 1024, 'KB')
