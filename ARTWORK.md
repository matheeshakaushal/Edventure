# edventure artwork

Campus and student imagery is illustrative.

- `art-arrival.jpg` is the 1672 × 941 homepage image.
- `art-study.jpg` and `art-library.jpg` are 768 × 1024 portrait crops.
- The twelve destination WebPs are 828 × 462. The fifteen earlier image files retain their supplied bytes.

## Destination chapter artwork

The new city backdrops are 1672 × 941. The independent student layers are 1040 px high with transparent edges and widths between 780 and 873 px. Both are packaged as WebP. The compositions are illustrative, and none were upscaled.

- London pairs Westminster at dusk with two students in cool-weather layers, one carrying a notebook.
- Sydney pairs the Opera House and Harbour Bridge with two students in casual clothes and a soft lime accent.
- Auckland pairs Waitematā Harbour and the Sky Tower with two students carrying backpacks and a notebook.
- Toronto pairs the CN Tower and autumn waterfront with two students in midnight and crimson layers.

## v0.9.6 hero artwork

The four city backdrops and student foregrounds received a new high-detail editorial treatment. The backdrops are 1672 × 941. Student layers range from 1154 to 1312 pixels wide and use transparent edges. The site uses high-quality WebP at each layer’s native dimensions.

## v0.9.10 foreground artwork

The hero includes soft-focus plane leaves for London, eucalyptus for Sydney, a silver fern for Auckland and autumn maple leaves for Toronto. The New Zealand portrait depicts a Sri Lankan woman and a Māori male student.

## v0.9.11 foliage

The near-camera foliage is clipped from each destination's own background image, preserving the original scene colour and photo detail.

## v0.9.14 Auckland foreground

The Auckland pair shares a closer eye line and the same 1536 × 1024 portrait frame as the other destinations. The source portrait was exported as transparent WebP at its native dimensions.

## v0.9.15 Europe chapter

A 1672 × 941 evening canal scene evokes a European university district. The separate student pair is a 1536 × 1024 transparent foreground. The assets retain their native dimensions and are illustrative.

## v0.9.18 portrait refinement

The New Zealand and Europe student cutouts have refined eyes, hair, fabric and skin detail. The site preserves the transparent 1536 × 1024 canvases and uses high-quality WebP exports at native size.

## v0.9.19 studio portrait finish

The New Zealand student wears a low ponytail with soft face-framing strands. Both the New Zealand and Europe student layers use natural skin retouch, soft directional lighting and a restrained rim light. Transparent WebP cutouts retain their native 1536 × 1024 canvas size.

## v0.9.20 photo finishing

All 25 existing photos received edge-aware noise cleanup, mild sharpening, and small tonal and colour adjustments. The edits preserve the source content, framing, and aspect ratios. Landscapes, campus photos and editorial images retain their source dimensions.

The five transparent portraits use 1296 × 864 and 2592 × 1728 WebP versions based on displayed size and device pixel density. The larger versions are upscaled from the existing 1536 × 1024 portraits. The standalone preview embeds the larger portrait files.

## v0.9.21 supplied hero artwork

The five destinations use the six supplied 2752 × 1536 landscape photographs. Europe uses the warmer canal view in light mode and the blue-hour canal view in dark mode. The landscapes retain their supplied composition and pixel dimensions in the WebP files.

Australia and Canada use the two supplied 2528 × 1696 portraits. Their white backdrops were made transparent for parallax. Each portrait received 8 transparent pixels of padding on each side to match the common 3:2 hero canvas. The web files retain the established 1296 × 864 and 2592 × 1728 export sizes. The United Kingdom, New Zealand and Europe use their existing portrait files.

## v0.9.22 supplied hero portraits

The United Kingdom, Australia, Canada and Europe use the supplied 2400 × 1610 PNG portraits. Their original transparency was retained. A total of 15 transparent pixels was added horizontally to fit the common 3:2 frame without cropping. The website uses 1296 × 864 and 2592 × 1728 WebP exports. New Zealand retains both of its previous portrait files.

## v1.1 brand photography grades

Content images were colour graded to match the two photography styles in the edventure brand guidelines. The source files are unchanged.

- Lime Fusion (`lf-*.webp`): daylight campus scenes with a soft Lime Fusion gradient map and a gentle lift. Used in the gallery, destination cards, destination pages and daytime campus moments.
- Crimson × Midnight (`cm-*.webp`): evening and focused-study scenes. Midnight Slate shadows, cooled mid-tones, directional light from the upper left and a soft vignette, with crimson details kept at full colour. Used in the application journey and evening campus moments.
- Hero landscapes also have 1600 px versions (`scene-*-1600w.webp`) for faster decoding.

## v1.3 section backgrounds

Full-bleed section backgrounds live in `assets/bg/`, one file per slot. They were prepared from the graded photos by `tools/make-bg.py` (enlarged with a fine grain where the source was smaller than the slot) and are stand-ins until new photography is made with `docs/image-prompts.md`.

| Slot | Prepared from |
|---|---|
| `why-light`, `why-dark` | `cm-arrival`, `cm-uk-2` |
| `path-school-light`, `path-school-dark` | `lf-au-3`, `cm-au-1` |
| `path-graduate-light`, `path-graduate-dark` | `lf-nz-2`, `cm-nz-1` |
| `path-working-light`, `path-working-dark` | `lf-ca-3`, `cm-ca-3` |
| `parents-light`, `parents-dark` | `cm-library`, `cm-nz-2` |
| `book` | `scene-europe-night` (cropped) |

The compare section reuses the hero landscapes, so it adds no new files.

