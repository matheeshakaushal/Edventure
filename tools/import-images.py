"""Turn an image pack (PNG files named by slot) into the web images the site uses.

The pack follows docs/image-prompts.md:
  <pack>/backgrounds/<slot>.png   section backgrounds  -> assets/bg/<slot>.webp and <slot>-960w.webp
  <pack>/hero/scene-<x>.png       hero landscapes      -> assets/scene-<x>-<w>w.webp and scene-<x>-1200w.webp
  <pack>/students/students-<x>.png  hero cut-outs (RGBA) -> assets/students-<x>.webp (1296 w) and students-<x>-<w>w.webp
  <pack>/gallery/lf-<x>-<n>.png   destination gallery  -> assets/lf-<x>-<n>.webp (828 w) and lf-<x>-<n>-<w>w.webp

<w> is the pack image's own width, capped at 2048 px for the hero (a hero performance rule): nothing is enlarged.
Smaller copies are made for phones and thumbnails. If <w> changes, update the srcset names in index.html.
Cut-outs: alpha values of 245 or more are set to fully opaque, so figures are solid over the landscape.

The hero keeps the owner's own landscapes and cut-outs (scene-*, students-*), so hero/ and students/
are skipped unless you add --hero. Only use --hero when the owner asks for new hero images, and then
update the hero srcsets in index.html to the new file names.

Run: python3 tools/import-images.py <pack folder> [--hero]
"""
from pathlib import Path
import sys
from PIL import Image
import numpy as np

A = Path(__file__).resolve().parent.parent / 'assets'
HERO_MAX = 2048


def save(im, path, width=None, quality=80):
    if width and im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im.save(path, 'WEBP', quality=quality, method=6)
    print(f'{path.relative_to(A.parent)}  {im.width}x{im.height}  {path.stat().st_size // 1024} KB')
    return im


def main(pack, hero=False):
    pack = Path(pack)
    (A / 'bg').mkdir(exist_ok=True)
    for f in sorted((pack / 'backgrounds').glob('*.png')):
        im = Image.open(f).convert('RGB')
        save(im, A / 'bg' / f'{f.stem}.webp')
        save(im, A / 'bg' / f'{f.stem}-960w.webp', 960, 78)
    for f in sorted((pack / 'hero').glob('scene-*.png')) if hero else []:
        im = Image.open(f).convert('RGB')
        w = min(im.width, HERO_MAX)
        save(im, A / f'{f.stem}-{w}w.webp', w, 82)
        save(im, A / f'{f.stem}-1200w.webp', 1200)
    for f in sorted((pack / 'students').glob('students-*.png')) if hero else []:
        im = Image.open(f).convert('RGBA')
        a = np.asarray(im).copy()
        a[..., 3] = np.where(a[..., 3] >= 245, 255, a[..., 3])
        im = Image.fromarray(a, 'RGBA')
        w = min(im.width, HERO_MAX)
        save(im, A / f'{f.stem}-{w}w.webp', w, 85)
        save(im, A / f'{f.stem}.webp', 1296, 85)
    for f in sorted((pack / 'gallery').glob('lf-*.png')):
        im = Image.open(f).convert('RGB')
        save(im, A / f'{f.stem}-{im.width}w.webp')
        save(im, A / f'{f.stem}.webp', 828)


if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if a != '--hero']
    if len(args) != 1:
        sys.exit(__doc__)
    main(args[0], hero='--hero' in sys.argv[1:])
