# edventure image prompt pack

Prompts for creating every photograph the website uses, in ChatGPT (image generation) or Nano Banana (Gemini image). Each prompt follows edventure Brand Guidelines 2.0 and the two brand photo styles, and is written for natural, high-resolution photographs with fine detail.

**How the prompts are built.** Every image is three blocks pasted together, in this order:

1. **Master block**: camera, light, skin, fabric and texture rules. The same for every image. ([§3](#3-master-block))
2. **Style block**: *Lime Fusion* (daylight) or *Crimson × Midnight* (evening). ([§4](#4-style-blocks))
3. **Slot block**: the scene, the cast, where the subject sits and where the image must stay calm so it can fade into the page. ([§7–§10](#7-section-backgrounds-assetsbg))

Then add the **Avoid list** ([§5](#5-avoid-list)) and the aspect ratio.

---

## Contents

1. [Quick start](#1-quick-start)
2. [Brand look in one page](#2-brand-look-in-one-page)
3. [Master block](#3-master-block)
4. [Style blocks](#4-style-blocks)
5. [Avoid list](#5-avoid-list)
6. [Cast and wardrobe](#6-cast-and-wardrobe)
7. [Section backgrounds (`assets/bg/`)](#7-section-backgrounds-assetsbg)
8. [Hero landscapes](#8-hero-landscapes)
9. [Hero student cut-outs](#9-hero-student-cut-outs)
10. [Destination gallery (Lime Fusion)](#10-destination-gallery-lime-fusion)
11. [Fixing and refining a result](#11-fixing-and-refining-a-result)
12. [Review checklist](#12-review-checklist)
13. [Export and replace](#13-export-and-replace)
14. [Using the images responsibly](#14-using-the-images-responsibly)

---

## 1. Quick start

1. Pick the slot you want to replace from the tables in §7–§10.
2. Copy the **Master block**, the slot's **Style block** and the **Slot block** into one prompt. Add the **Avoid list** at the end.
3. Ask for the slot's aspect ratio and the highest resolution the tool offers.
4. Generate four to eight variations. Keep the most natural one, not the most dramatic one.
5. Fix small faults with an edit pass (§11), then check it against §12.
6. Export at the slot's size and file name (§13) and save it over the old file. The website picks it up with no code change.

**ChatGPT.** Write in plain sentences, starting with “Create a photograph:”. Put the Avoid list after “Avoid:”. Say the aspect ratio in words (“landscape, 3:2”). For a cut-out, ask for a transparent background.

**Nano Banana.** Same text. Set the aspect ratio in the tool where you can. To keep a set consistent, upload one approved image from the same set as a reference and add: *“Match the colour grade, light direction and lens look of the reference image. Do not copy its people or layout.”*

**Resolution.** Choose the largest output the tool allows. If the file is smaller than the slot size, enlarge it with a dedicated photo upscaler (not a browser resize) before export, and check faces and hands again at 100 % afterwards.

---

## 2. Brand look in one page

| | Value | How it shows up in photos |
|---|---|---|
| Crimson | `#E7474B` (Deep Red `#C92F3C`) | One accent per frame: scarf, jumper, backpack, umbrella, notebook. Never a red cast over the whole image. |
| Lime | `#B8D856` (light `#E4F68A`) | Fresh foliage, a lime notebook, sage or lime knitwear, green-gold bounce light in daylight images. |
| Slate | `#252B31` (midnight `#151D23`) | Dark jackets, shadows, evening skies, stone in shade. |
| Page colours | Light `#FAFAF6`, light inset `#EFF2ED`, dark `#14181C`, dark inset `#1B2025` | The calm side of each background image should sit close to these tones so the fade is invisible. |
| Motif | Route lines and nodes | Paths, walkways, bridges, rail lines and riverbanks that lead the eye. Never drawn into the photo. |
| Mood | Clear, honest, encouraging | Real campus life, families planning together, quiet confidence. Not luxury, not hype. |

**Two photo styles**

- **Lime Fusion (LF)**: daylight, fresh and optimistic. Used for the light theme and the destination galleries.
- **Crimson × Midnight (CM)**: evening, calm and cinematic, with crimson as the only strong colour. Used for the dark theme and the booking section.

**Which style goes where**

- `*-light` background slots: Lime Fusion.
- `*-dark` background slots and `book`: Crimson × Midnight.
- Gallery `lf-*`: Lime Fusion.
- Hero landscapes: the destination's own light, as described per slot.

---

## 3. Master block

Paste this first, unchanged, for every image.

```text
Create a photograph. Editorial documentary photography of real life, captured on a
full-frame mirrorless camera (Sony α7R V class, 61 MP) with a professional prime lens,
processed from RAW with true-to-life colour. Ultra-high resolution with fine micro-detail
that holds up at a 100% crop.

People: natural, unretouched skin with visible pores, fine facial hair, slight unevenness
of tone, natural under-eye texture and tiny imperfections. Individual flyaway hairs and
real hair texture. Eyes with natural catchlights from the scene's light and a little
asymmetry. Natural teeth, not bleached. Relaxed, anatomically correct hands with five
fingers and natural nails. Genuine, mid-moment expressions: people talking, listening,
laughing or thinking, not posing. Nobody looks into the lens unless the brief says so.

Materials: real fabric texture (knit stitches, wool fibres, cotton creases, denim twill,
slight pilling), worn edges on bags and books, paper grain, scuffed paving, weathered
stone, glass with true reflections, leaves with veins and small blemishes.

Light and optics: physically plausible light from one main direction with soft natural
fill, true contact shadows, gentle subsurface glow on backlit ears and fingers. Optical
depth of field with smooth, round bokeh; focus exactly on the nearest eye of the main
subject. Mild natural lens vignetting, faint chromatic fringing only on very high-contrast
edges, fine luminance grain like ISO 200-400. Level horizon, correct perspective,
realistic scale between people and buildings.

Content rules: no readable text, signage, logos, brand marks or university crests
anywhere in the frame. No watermark, border or caption.
```

**Lens guide** (the slot blocks name one)

| Use | Lens and settings |
|---|---|
| Environmental portrait, one or two people | 50 mm f/1.4 at f/2, 1/500 s |
| Close, intimate single portrait | 85 mm f/1.4 at f/1.8 |
| Small group with place visible | 35 mm f/1.4 at f/2.8 |
| Landscape with landmark | 24-70 mm f/2.8 at 35-50 mm, f/8, tripod |
| Evening scenes | Same lenses, wide open, ISO 800-1600, natural noise |

---

## 4. Style blocks

### Lime Fusion (daylight)

```text
Style: Lime Fusion. Bright late-morning or early-afternoon daylight, clean and optimistic.
Soft contrast with open, airy shadows and a gentle green-gold bounce from grass and trees.
The palette leans towards fresh greens, sage and lime (#B8D856, #E4F68A) in foliage and
one clothing accent, with one crimson accent (#E7474B) such as a scarf, jumper or notebook.
Everything else is neutral: cream, oat, denim, charcoal slate (#252B31). Skin tones stay
true and warm; whites are slightly warm (#FAFAF6), never blue. Natural, not saturated.
```

### Crimson × Midnight (evening)

```text
Style: Crimson x Midnight. Blue hour or early evening. Cool midnight-slate shadows
(#151D23, #252B31) and cooled, slightly desaturated mid-tones. One warm key light from the
upper left: a low sun, a window or a street lamp. A gentle natural vignette. Crimson
(#E7474B, #C92F3C) is the only saturated colour in the frame, on one object such as a
scarf, jumper, umbrella or book; everything else is cool neutral. Calm and cinematic but
believable, with fine grain and real low-light noise in the shadows.
```

---

## 5. Avoid list

Add this at the end of every prompt. In ChatGPT and Nano Banana, write it as a sentence starting “Avoid:”.

```text
Avoid: plastic or waxy skin, beauty retouching, airbrushing, over-sharpening, HDR halos,
oversaturated colour, illustration, painting, 3D render, CGI or video-game look, doll-like
or identical faces, the same face repeated, extra or missing fingers, fused or bent hands,
warped glasses, mismatched earrings, floating objects, impossible shadows, duplicated
limbs, perfect symmetry, very white teeth, wide stock-photo grins, everyone looking at the
camera, studio backdrop (unless asked), readable text, gibberish lettering, signage,
logos, brand names, university crests or flags with text, watermarks, borders, captions,
lens-flare streaks, fisheye distortion, tilted horizon, heavy vignette, red colour cast.
```

---

## 6. Cast and wardrobe

**People.** Most visitors are Sri Lankan students and their families. Lead subjects are students aged 18 to 30 of Sri Lankan and wider South Asian heritage, with a natural mix of other international students around them. Families in the parents slots: one or two parents in their 40s or 50s with a student. Mix body types, hair textures and heights. Glasses, hijabs and everyday jewellery are welcome where natural.

**Clothing.** Contemporary, modest, everyday campus clothes. Layer for the climate of each destination. Per frame: one lime or sage piece, at most one crimson piece, the rest neutral (cream, oat, denim, charcoal, navy, slate). No visible brand names or logos on clothing, bags, laptops or cups.

**Props.** Notebooks (lime, crimson, kraft brown), a laptop with a plain lid, a reusable cup, backpacks, folders, printed course guides with no readable text.

**Expressions.** Thoughtful, curious, relieved, quietly confident, laughing with friends. No exaggerated poses or celebration jumps.

**Keep the set believable.** Do not reuse the same face across different slots. Give each destination its own cast.

---

## 7. Section backgrounds (`assets/bg/`)

These photos sit behind the home page sections and fade into the page colour, so composition matters more than anywhere else. Each slot names a **subject zone** (where the people are) and a **calm zone** (soft, low-detail and close to the page tone, so the fade is invisible). Leave clear headroom above heads: the top 15 % of the frame fades away.

| Slot file | Section | Style | Ratio and export size | Subject zone | Calm zone |
|---|---|---|---|---|---|
| `why-light.webp` | Why edventure | LF | 3:2 · 2400 × 1600 | right third | left half, light |
| `why-dark.webp` | Why edventure | CM | 3:2 · 2400 × 1600 | right third | left half, dark |
| `path-school-light.webp` | Starting point: after O/Ls or A/Ls | LF | 3:2 · 2400 × 1600 | centre-right | left third, light |
| `path-school-dark.webp` | same | CM | 3:2 · 2400 × 1600 | centre-right | left third, dark |
| `path-graduate-light.webp` | Starting point: after a degree or HND | LF | 3:2 · 2400 × 1600 | centre-right | left third, light |
| `path-graduate-dark.webp` | same | CM | 3:2 · 2400 × 1600 | centre-right | left third, dark |
| `path-working-light.webp` | Starting point: already working | LF | 3:2 · 2400 × 1600 | centre-right | left third, light |
| `path-working-dark.webp` | same | CM | 3:2 · 2400 × 1600 | centre-right | left third, dark |
| `parents-light.webp` | For parents | LF | 4:3 · 2400 × 1800 | left-centre | right half, light |
| `parents-dark.webp` | For parents | CM | 4:3 · 2400 × 1800 | left-centre | right half, dark |
| `book.webp` | Book a consultation | CM | 16:9 · 2400 × 1350 | no people, or tiny distant figures | left half, dark |

> On phones these images become full-width bands that fade at the top and bottom. Keep faces between 25 % and 60 % of the frame height so they survive both crops.

### `why-light.webp` (LF, 3:2)

```text
Slot: A Sri Lankan woman student, about 20, stands on a university path on her first
morning abroad, looking up and slightly to the left with a calm, hopeful smile, holding a
crimson notebook against a cream knit jumper, a sage canvas backpack on one shoulder.
Behind her, softly out of focus, a historic stone archway and young trees in fresh leaf.
Framing: waist-up, 50mm f/1.4 at f/2, she stands in the right third of the frame, face
at about 35% from the top, with generous headroom. The left half of the frame is a bright,
soft, almost featureless background of pale stone and sunlit haze, close to warm off-white
(#FAFAF6), so it can fade into a white page. Landscape 3:2.
```

### `why-dark.webp` (CM, 3:2)

```text
Slot: Two students, a Sri Lankan man and woman in their early twenties, walk side by side
through a stone university quadrangle at blue hour, talking and smiling, coats on, she
wears a crimson wool scarf. Warm light from a lit window on the upper left catches their
faces. Framing: thigh-up, 50mm at f/1.8, both in the right third of the frame, faces at
about 35-40% from the top. The left half is deep, quiet slate shadow (#14181C) with only a
hint of stone texture, so it can fade into a dark page. Landscape 3:2.
```

### `path-school-light.webp` (LF, 3:2) — after O/Ls or A/Ls

```text
Slot: Two first-year students, about 18 or 19, Sri Lankan woman and man, walk and laugh
across a green campus lawn on a sunny morning; she wears a lime knit jumper and white
headphones around her neck, he carries a crimson folder. Modern glass and timber campus
buildings behind them, students sitting on the grass far behind, softly out of focus.
Framing: thigh-up, 35mm f/2, the pair sits centre-right, faces at about 35% from the top.
The left third is soft green and pale sky, low in detail and light in tone. Landscape 3:2.
```

### `path-school-dark.webp` (CM, 3:2)

```text
Slot: A small group of three first-year students walks out of a modern campus building
in the early evening, chatting, backpacks on; one Sri Lankan woman in a crimson jumper is
nearest the camera, mid-laugh. Warm light spills from the building's tall windows on the
upper left. Framing: thigh-up, 35mm f/1.8, group centre-right. The left third is deep
slate shadow with soft out-of-focus window glow. Landscape 3:2.
```

### `path-graduate-light.webp` (LF, 3:2) — after a degree or HND

```text
Slot: Three or four postgraduate students in their mid-twenties work around a laptop on
an outdoor wooden table beside a modern campus building, one Sri Lankan man explaining a
point with an open hand while the others listen; a lime notebook and a reusable cup on the
table. Mountains or trees far behind, softly blurred. Framing: 35mm f/2.8, the table and
group sit centre-right, faces at about 35-45% from the top. The left third is soft,
bright foliage and sky, low in detail. Landscape 3:2.
```

### `path-graduate-dark.webp` (CM, 3:2)

```text
Slot: Postgraduate students in their mid-twenties at a long table in a campus study
space after dark, one Sri Lankan woman in a crimson cardigan leaning in to point at a
laptop screen (screen content not readable), two others listening. A warm desk lamp on
the upper left, cool shadows elsewhere. Framing: 35mm f/1.8, group centre-right. The left
third is quiet slate darkness with a few soft bokeh lights. Landscape 3:2.
```

### `path-working-light.webp` (LF, 3:2) — already working

```text
Slot: A Sri Lankan professional in her late twenties, smart-casual (oat blazer over a
lime knit top), stands on a campus walkway between modern buildings and autumn trees,
holding a coffee cup and smiling up at the leaves, considering her next step. Framing:
waist-up, 50mm f/1.8, she sits centre-right, face at about 35% from the top. The left
third is bright, soft, out-of-focus foliage and pale building facade. Landscape 3:2.
```

### `path-working-dark.webp` (CM, 3:2)

```text
Slot: A Sri Lankan man in his late twenties in a charcoal overcoat and crimson scarf
walks out of a university library at dusk with a laptop bag, a thoughtful half-smile.
Warm light from the library entrance on the upper left, a few red autumn leaves on the
path. Framing: waist-up, 50mm f/1.6, centre-right. The left third is deep slate shadow
with faint stone texture. Landscape 3:2.
```

### `parents-light.webp` (LF, 4:3)

```text
Slot: A Sri Lankan family at home planning together: a mother and father in their late
40s sit at a sunlit dining table with their daughter, about 19, looking at printed course
guides and a laptop (no readable text). The daughter explains something; the parents lean
in, attentive and reassured. A teapot and cups, a lime notebook, soft morning light from a
window on the upper left. Framing: 35mm f/2.8, the family sits left-centre, faces at about
35-45% from the top. The right half of the frame is a bright, softly blurred wall and
window light, close to warm off-white (#EFF2ED to #FAFAF6). Landscape 4:3.
```

### `parents-dark.webp` (CM, 4:3)

```text
Slot: The same kind of family moment in the evening: a Sri Lankan father and mother in
their 50s and their son, about 22, at a kitchen table under a warm pendant lamp, reviewing
a written study plan together; the son wears a crimson jumper. Calm, trusting expressions.
Framing: 35mm f/2, family left-centre. The right half is quiet slate shadow (#1B2025) with
a hint of a dark window. Landscape 4:3.
```

### `book.webp` (CM, 16:9)

```text
Slot: A historic European university town at blue hour, seen across a calm canal: stone
and brick gabled buildings with warm lit windows on the right, a slender college tower in
the middle distance, an old stone bridge, an iron street lamp and a wet cobbled embankment
in the foreground. At most a few tiny, distant figures. Framing: 35mm, f/8, tripod, eye
level. The left half is calm: still water and deep blue-slate sky with little detail, so
white text can sit over it. Landscape 16:9.
```

---

## 8. Hero landscapes

> **Fixed (owner decision, v1.5).** The hero keeps its v1.3 images. Do not create, import or replace hero landscapes or student cut-outs. This section is kept only as a record of how the current hero images were briefed.

The hero keeps its current layout, so new landscapes must match the existing composition: a framing branch or foliage in the top-left corner, the landmark in the middle distance right of centre, water or open ground in the lower half where the student pair stands, and calm sky in the upper centre where the destination title sits. **No people** (the students are a separate layer).

| File (master) | Ratio and size | Light |
|---|---|---|
| `scene-uk.webp` | 16:9 · 2752 × 1536 | sunset, warm sky |
| `scene-au.webp` | same | clear late morning |
| `scene-nz.webp` | same | bright afternoon, scattered cloud |
| `scene-ca.webp` | same | golden autumn afternoon |
| `scene-europe.webp` | same | soft late afternoon |
| `scene-europe-night.webp` | same | blue hour, lamps on (dark theme) |

Shared slot text for every landscape:

```text
Slot rules: Wide landscape photograph, no people. Shot from a riverside or harbourside
viewpoint at eye level with a 24-70mm lens at about 35mm, f/8, tripod. Foreground framing
branch or foliage entering from the top-left corner, slightly out of focus. Landmark in the
middle distance, right of centre. Water or open lawn across the lower half, clear and
uncluttered in the lower middle. Calm, simple sky in the upper centre. Real atmospheric
haze, true reflections, natural weathering on stone and metal. Landscape 16:9.
```

Per destination (add after the shared text):

- **UK** — *“Westminster seen across the River Thames at sunset: the Houses of Parliament and the clock tower, Westminster Bridge with its green arches, a dramatic but natural red-orange sky with soft cloud, warm reflections on the river, a stone embankment wall in the lower left, an old plane tree framing the top left.”*
- **Australia** — *“Sydney Harbour on a clear late morning: the Opera House sails and the Harbour Bridge, deep blue water with gentle ripples, sandstone rocks and ferns in the lower left foreground, a eucalyptus branch framing the top left.”*
- **New Zealand** — *“Auckland skyline and the Sky Tower across the Waitematā Harbour on a bright afternoon with scattered white cloud, small boats on the water, a green volcanic cone on the right, a grassy bank, flax and native shrubs in the lower left, a pōhutukawa branch framing the top left.”*
- **Canada** — *“The Toronto skyline and the CN Tower across Lake Ontario on a golden autumn afternoon, calm water with long reflections, flat lakeside rocks in the lower left, a red maple branch framing the top left with a few leaves on the rocks.”*
- **Europe** — *“A historic European university district beside a canal in soft late-afternoon light: gabled brick and stone buildings on the right, a college tower in the middle distance, a low stone bridge, an iron street lamp and a bench on a cobbled embankment in the lower left, a tree with a few red leaves framing the top left.”*
- **Europe, night** — *Same viewpoint and buildings as Europe, at blue hour: warm lit windows, the street lamp on, a lit tram crossing the bridge, deep blue sky with the last light on the horizon.* Generate it from the approved day image using an edit (“Change the time of day to blue hour. Keep the viewpoint, buildings and framing identical.”) so the two line up.

---

## 9. Hero student cut-outs

> **Fixed (owner decision, v1.5).** The hero keeps its v1.3 images. Do not create, import or replace hero landscapes or student cut-outs. This section is kept only as a record of how the current hero images were briefed.

One pair of students per destination, walking and talking to each other, shown thigh-up. Each cut-out sits over its landscape, so the light must match that scene.

| File (master) | Ratio and size | Background |
|---|---|---|
| `students-{uk,au,nz,ca,europe}-2592w.webp` | 3:2 · 2592 × 1728 | transparent |

Shared slot text:

```text
Slot rules: Two university students walking side by side towards the camera, slightly
turned to each other mid-conversation, one gesturing with an open hand, both holding
notebooks or folders, backpacks on. Framed from mid-thigh up, centred, filling about 60%
of the frame height, heads at about 15% from the top. 50mm f/4 so both are sharp. Light
direction and colour must match the scene named below. Plain transparent background
(if transparency is not available: a flat, even mid-grey #808080 seamless background
with no shadows, for cutting out later). Clean, detailed hair edges.
```

Per destination:

- **UK** — *“Matches a warm sunset backlight from the right. A Black British woman in a camel check coat with a crimson-and-navy notebook, and a Sri Lankan man in glasses with a navy overcoat and a long crimson wool scarf.”*
- **Australia** — *“Matches bright late-morning sun from the upper left. A woman with auburn hair in a sage utility jacket carrying a navy folder, and a Sri Lankan man in a light grey overshirt with a lime-green backpack and a green notebook.”*
- **New Zealand** — *“Matches bright afternoon light from the left. A Sri Lankan woman with a ponytail in an olive field jacket holding a lime notebook, and a man with curly dark hair in a navy zip jacket with a dark notebook.”*
- **Canada** — *“Matches golden autumn light from the left. A young man in a crimson beanie and navy wool jacket with a crimson backpack, and a Sri Lankan man in a charcoal coat with a burgundy scarf and kraft notebooks.”*
- **Europe** — *“Matches soft late-afternoon light from the left. A Sri Lankan man in a navy overshirt with a crimson backpack, and a Black woman with long braids in a cream cable-knit jumper with a crimson backpack and a kraft notebook.”*

After cutting out: keep soft, natural hair edges (no halo), no ground shadow, and export as WebP with transparency at 2592, 2048 and 1296 px wide (§13).

---

## 10. Destination gallery (Lime Fusion)

Used on the destination pages, in the destinations menu and in the photo viewer. Keep each scene close to the description below: the website's image descriptions (alt text in `app.js`, `photoAlt`) describe exactly these scenes. If you change a scene, update its description too.

All gallery images: **16:9, export 1656 × 924**, Lime Fusion style, 35-50 mm, f/2-2.8.

| File | Scene |
|---|---|
| `lf-uk-1.webp` | A student in a crimson scarf holding a book outside a historic stone university building, autumn morning, looking up and smiling. |
| `lf-uk-2.webp` | Students in scarves chatting as they walk across a stone quadrangle, Gothic windows behind, a red-leafed creeper on the wall. |
| `lf-uk-3.webp` | A student holding a tablet smiles while walking with friends past Gothic buildings on a bright, cool day. |
| `lf-au-1.webp` | Three students with backpacks and folders talking on a sunny campus lawn, modern buildings and gum trees behind. |
| `lf-au-2.webp` | Three students chatting on a campus path beside a glass-fronted building, students on the grass behind. |
| `lf-au-3.webp` | Two students laughing as they walk across a green campus lawn in morning sun. |
| `lf-nz-1.webp` | Four students working on a laptop at an outdoor table with snow-capped mountains behind. |
| `lf-nz-2.webp` | Students discussing a group project around a laptop outside a modern timber-and-glass building. |
| `lf-nz-3.webp` | Students sharing notes at an outdoor table while one points to a laptop screen (screen not readable), lake and hills behind. |
| `lf-ca-1.webp` | Two students talking on an autumn campus path lined with red maple trees. |
| `lf-ca-2.webp` | Students walking together between modern campus buildings and autumn maples. |
| `lf-ca-3.webp` | A student holding a coffee cup smiles up at red autumn leaves on campus. |

Slot text template (fill in the scene):

```text
Slot: [scene from the table]. Lead subject is a Sri Lankan student; the others are a
natural international mix. Candid moment, people interacting with each other, not the
camera. Main subject on a third line, face at about 35-40% from the top. Background
softly out of focus with real campus life. Landscape 16:9.
```

---

## 11. Fixing and refining a result

Use these as follow-up messages in the same chat (ChatGPT) or as edit prompts (Nano Banana). Change one thing at a time.

- **Skin too smooth:** “Keep everything the same. Restore natural skin texture with visible pores and fine facial hair; remove any retouched look.”
- **Too saturated or too sharp:** “Keep the composition. Lower saturation by about 15%, soften the contrast, and remove over-sharpening halos.”
- **Hands:** “Fix the left hand of the woman so it has five natural fingers holding the notebook. Change nothing else.”
- **Text or logos:** “Remove all lettering from the signs, cups, laptop and clothing. Keep the surfaces and their texture.”
- **More room for the fade:** “Extend the scene on the left by 30% with more of the same soft, out-of-focus background. Keep the people exactly as they are.”
- **Subject in the wrong place:** “Recompose so the two students sit in the right third of the frame; extend the background on the left.”
- **Light mismatch (cut-outs):** “Relight the students so the key light comes from the upper left, warm, matching a late-afternoon scene.”
- **Colour accent:** “Change the scarf to crimson (#E7474B). Keep its fabric texture and folds.”

---

## 12. Review checklist

Check every image at 100 % before you use it.

**Realism**

- [ ] Hands, fingers, nails, glasses, earrings and bag straps are correct and consistent.
- [ ] Eyes look in the same direction, with catchlights that match the light source.
- [ ] Skin shows natural texture; hair has real strands and flyaways.
- [ ] Shadows fall one way and people touch the ground or seats believably.
- [ ] No two people share the same face, in this image or across the set.
- [ ] No warped architecture, melted railings or impossible reflections.

**Brand**

- [ ] The style matches its slot (Lime Fusion or Crimson × Midnight).
- [ ] One crimson accent at most; lime or sage present in Lime Fusion images.
- [ ] Lead subject reflects the Sri Lankan audience; the cast is varied across the set.
- [ ] The calm zone is soft, low in detail and close to the page tone (§7).
- [ ] Faces sit between 25 % and 60 % of the frame height in background slots.

**Content**

- [ ] No readable text, logos, crests, flags with text or brand names.
- [ ] Nothing suggests a specific university, partnership, scholarship, visa outcome or result.
- [ ] The scene still matches its alt text (gallery images).

---

## 13. Export and replace

Save the generated images as PNG in one pack folder, named by slot:

```
<pack>/backgrounds/<slot>.png        e.g. why-light.png, path-school-dark.png, book.png
<pack>/gallery/lf-<x>-<n>.png        e.g. lf-uk-1.png
```

Then run `python3 -I tools/import-images.py <pack>`. It writes these WebP files into `assets/`, where `<w>` is the image's own width:

| Set | Files written |
|---|---|
| Section backgrounds | `bg/<slot>.webp` (quality 80) and `bg/<slot>-960w.webp` for phones |
| Gallery | `lf-<x>-<n>-<w>w.webp` for large views and `lf-<x>-<n>.webp` (828 w) for cards |

Notes:

- Hero images are fixed at the v1.3 set. The script skips a pack's `hero/` and `students/` folders and never writes `scene-*` or `students-*` files.
- Nothing is ever enlarged, so a smaller image is served at its own size.
- If an image's width differs from the current one (1536 px for most backgrounds, 1672 px for the gallery), update the matching srcset widths in `index.html` and the gallery file name in `app.js`.
- Keep the same aspect ratio as the slot. The page crops with `object-fit: cover`, so a different ratio still works but may cut off a face.
- People scale: the site draws each section photo so its people match the hero cut-outs. After replacing a photo with people, measure the head height (top of hair to chin) as a share of the photo's height and update that section's `--head` in `styles.css`. Frame people so a head is roughly 15 to 20% of the photo's height; closer portraits end up drawn small.
- After replacing images, open the site in both light and dark themes and on a phone, and check that each fade is invisible.

---

## 14. Using the images responsibly

- These are illustrative photographs of people who are not edventure students or clients. Do not attach names, quotes, results or stories to them. The stories section stays empty until real, consented stories are supplied.
- Do not show real university names, crests or logos, so no image implies a partnership that has not been verified.
- Landmarks are fine. Keep visa, admissions and cost claims out of images entirely; those belong in the text, linked to official sources.
- Follow the terms of the tool you use, and keep its output records with your project files.
