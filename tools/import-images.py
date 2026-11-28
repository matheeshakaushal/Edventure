"""Turn an image pack (PNG files named by slot) into the web images the site uses.

The pack follows docs/image-prompts.md:
  <pack>/backgrounds/<slot>.png   section backgrounds  -> assets/bg/<slot>.webp and <slot>-960w.webp
  <pack>/gallery/lf-<x>-<n>.png   destination gallery  -> assets/lf-<x>-<n>.webp (828 w) and lf-<x>-<n>-<w>w.webp

Hero images are fixed (owner decision, v1.5): the hero keeps its v1.3 landscapes and cut-outs.
This script never writes scene-* or students-* files, and skips a pack's hero/ and students/ folders.

Nothing is enlarged. Smaller copies are made for phones and thumbnails.
If an image's width changes, update the srcset widths in index.html.

Run: python3 -I tools/import-images.py <pack folder>   (needs Pillow)
"""
from pathlib import Path
import sys
from PIL import Image

A = Path(__file__).resolve().parent.parent / 'assets'


def save(im, path, width=None, quality=80):
    if width and im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im.save(path, 'WEBP', quality=quality, method=6)
    print(f'{path.relative_to(A.parent)}  {im.width}x{im.height}  {path.stat().st_size // 1024} KB')
    return im


def main(pack):
    pack = Path(pack)
    (A / 'bg').mkdir(exist_ok=True)
    for f in sorted((pack / 'backgrounds').glob('*.png')):
        im = Image.open(f).convert('RGB')
        save(im, A / 'bg' / f'{f.stem}.webp')
        save(im, A / 'bg' / f'{f.stem}-960w.webp', 960, 78)
    for fixed in ('hero', 'students'):
        if any((pack / fixed).glob('*.png')):
            print(f'Skipped {fixed}/: hero images are fixed and are never replaced (see docs/PROJECT-CONTEXT.md).')
    for f in sorted((pack / 'gallery').glob('lf-*.png')):
        im = Image.open(f).convert('RGB')
        save(im, A / f'{f.stem}-{im.width}w.webp')
        save(im, A / f'{f.stem}.webp', 828)


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
