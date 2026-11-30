# Photo prompts for ChatGPT (v1.20)

The owner asked for prompts to make every photo for the 26 new destinations in ChatGPT, matching the current photos and the theme, as clear and crisp as possible. This file is the record. The same prompts, filled in for each destination and ready to copy, are on the prompt page: https://claude.ai/artifact/RZZZAWQnYzqzsiwaCMXaMp (private to the owner). The page also keeps a tick list of the photos made, in the owner's browser.

Both are written by `tools/photo-prompts/build.py` from the wording in `tools/photo-prompts/data.py`. Change the wording there, run the script, and republish the page.

Every destination's page already works without photos: it shows route lines until they arrive. Add photos one destination at a time, whenever you like.

## What to make

| Destination | Photos | Optional |
|---|---|---|
| **Worldwide** (United States, Malaysia, Singapore, UAE, Japan, South Korea, China, India) | 6: three campus life, the landscape, At a glance day and evening | The hero cut-out, only for a destination you want in the home hero. The hero shows at most seven scenes and five are used, so at most two more. |
| **European countries** (18) | 5: three campus life, At a glance day and evening | A page header landscape. Without it, the page uses Europe's landscape. |

Start with the three campus photos: the first one also becomes the destination's picture in the menu and in At a glance until those photos arrive.

## How to make each photo in ChatGPT

1. **One chat per destination.** Open a new chat in ChatGPT and attach the seven reference photos (`edventure-photo-references.zip`, unzipped). They are the current site's photos, so the new ones match.
2. **Paste the brief** (below, filled in for the destination). ChatGPT replies "Ready".
3. **Paste one photo prompt at a time.** Wait for each photo before the next. The evening At a glance photo is an edit of the daytime one, so make them in order.
4. **Check it at full size:** faces, hands, glasses, buildings, and that there is no lettering. If something is wrong, use a fix below.
5. **Download it** (click the photo, then the download button). Use the highest quality ChatGPT offers.

## After ChatGPT: crop, upscale, name, upload

ChatGPT makes photos about 1,536 px wide. The site needs 2,000 px or more to stay crisp, so every photo is enlarged two times with an upscaler.

1. **Crop** the photos marked 16:9: keep the middle and trim a strip off the top and bottom. Windows: Photos › Edit › Crop › Aspect ratio 16:9. Mac: Preview › Tools › Crop, or Photos › Edit › Crop › 16:9.
2. **Upscale 2×** with [Upscayl](https://upscayl.org) (free, for Windows, Mac and Linux). Choose a model meant for photos, not one for digital art, and save as PNG. A 1,536 px photo becomes 3,072 px.
3. **The cut-out** needs a transparent background. If ChatGPT gave a grey one, or the corners turn grey after upscaling, remove the background: Windows: Paint › Remove background. Mac: Preview › Tools › Remove Background. Check that the corners are see-through.
4. **Name each file** by its slot, for example `lf-us-1.png`.
5. **Upload** in the admin: open the destination, then the tab named below. The admin checks the size and shape, and asks you to measure the people. Or send the files to Claude Code to install.

| Photo | File | Shape | Crop to 16:9 | Width after upscaling | Upload on |
|---|---|---|---|---|---|
| Campus life 1 | `lf-<key>-1.png` | 16:9 | Yes | 2,000 px (at least 1,672) | Photos tab › Campus photo 1 |
| Campus life 2 | `lf-<key>-2.png` | 16:9 | Yes | 2,000 px (at least 1,672) | Photos tab › Campus photo 2 |
| City life | `lf-<key>-3.png` | 16:9 | Yes | 2,000 px (at least 1,672) | Photos tab › Campus photo 3 |
| Landscape | `scene-<key>.png` | 16:9 | Yes | 2,048 px | Hero scene tab › Landscape |
| At a glance, day | `dest-<key>-light.png` | 3:2 | No | 2,000 px | Photos tab › At a glance › Daytime |
| At a glance, evening | `dest-<key>-dark.png` | 3:2 | No | 2,000 px | Photos tab › At a glance › Evening |
| Hero cut-out (optional) | `students-<key>.png` | 3:2 | No | 1,536 px, transparent | Hero scene tab › Student cut-out |
| Page header (optional) | `page-<key>.png` | 16:9 | Yes | 2,048 px | Photos tab › Page header |

## If a photo isn't right

Send one of these in the same chat:

- **Not sharp enough:** "Make the same photo again, sharper and crisper: fine detail in faces, hair, fabric and buildings, with no softness or smoothing. Keep everything else the same."
- **Too yellow or orange:** "Make the same photo again with a neutral white balance: clean white whites and true skin tones, with no yellow or orange tint. Keep everything else the same."
- **Text or a logo appeared:** "Make the same photo again without any readable text, signs, logos or lettering. Keep everything else the same."
- **People too large:** "Make the same photo again from further back, so the people are smaller in the frame: the tallest head about one sixth of the image height. Keep everything else the same."
- **Hands or faces look wrong:** "Make the same photo again with natural hands (five fingers each) and natural, undistorted faces and glasses. Keep everything else the same."
- **Looks like a render:** "Make the same photo again as a real camera photograph: natural light, real textures and fine film-like grain, not a 3D render or illustration. Keep everything else the same."

## The reference photos

Attach all seven at the start of each chat. They are in `edventure-photo-references.zip`, made from the site's own files:

- `ref-1-landscape-sydney.jpg` (from `assets/scene-au-2048w.webp`): Hero landscape: view, branch framing, sky, colour.
- `ref-2-landscape-london.jpg` (from `assets/scene-uk-2048w.webp`): Hero landscape at sunset.
- `ref-3-cutout.png` (from `assets/students-uk-1536w.webp`): Hero cut-out framing, on a transparent background.
- `ref-4-campus-life.jpg` (from `assets/lf-uk-2-2000w.jpg`): Campus life: people scale, clothes, accents.
- `ref-5-campus-group.jpg` (from `assets/lf-nz-1-2000w.jpg`): Campus life: a group at a table.
- `ref-6-day.jpg` (from `assets/bg/why-light-2000w.jpg`): Lime Fusion daylight: calm left side, person on the right.
- `ref-7-evening.jpg` (from `assets/bg/why-dark-2000w.jpg`): Crimson × Midnight evening: one warm light, slate shadows.

## Message 1: the brief

Fill in the destination card (see Destination cards below), then paste it as the first message of the chat.

```text
I'm making photographs for edventure, an honest study-abroad guide for students and families in Sri Lanka. In this chat you'll make a set of photos for one destination, one at a time, when I ask. Don't make an image yet: read this brief and reply "Ready".

REFERENCES. The attached photos are from the current website. Match their look: light, colour grade, lens look, sharpness, realism and level of detail. Use them for the look only. Never copy their people, faces, buildings or layout.

DESTINATION: {Name}
- Best-known view: {view}
- Light for that view: {light}
- Campus look: {campus}
- Clothes for the climate: {clothes}

FOR EVERY PHOTO
- A real photograph, never an illustration, painting or 3D render. Full-frame camera, prime lens, shot from RAW.
- Ultra-sharp and crisp, with real fine detail that holds up when zoomed in: hair strands, eyelashes, catchlights, fabric weave and knit stitches, stone, brick and leaves. No softness, smudging or smoothing.
- True-to-life colour with a neutral white balance: whites are clean white, never yellow, orange or sepia. No haze. Natural contrast, with detail kept in bright skies and in dark clothes.
- People: university students aged 18 to 30. The lead person is Sri Lankan; classmates are a natural international mix. Relaxed, natural expressions, mid-conversation; nobody looks at the camera. Never repeat a face from an earlier photo in this chat.
- Skin: clean and healthy, like a lightly retouched editorial portrait, with fine natural texture. Never plastic, waxy or airbrushed.
- Clothes: modest and everyday, for the climate. One lime or sage piece (#B8D856) and at most one crimson piece (#E7474B) per photo; everything else cream, oat, denim, navy or charcoal (#252B31). No logos.
- No readable text anywhere: no signs, logos, crests, flags, watermarks or captions. No real, recognisable university.
- Avoid: HDR look, oversaturation, over-sharpening halos, extra or fused fingers, warped faces, glasses or buildings, tilted horizons, heavy vignettes, lens flare.
- Size: landscape, the largest size you can make, at the highest quality.
```

## The photo prompts

`{n}` is the photo's number in the chat and `{total}` the number of photos. Worldwide destinations make them in this order: campus life 1 to 3, the landscape, At a glance day and evening, then the optional cut-out. European countries: campus life 1 to 3, At a glance day and evening, then the optional page header.

### Campus life 1: `lf-<key>-1`

Campus life, and the destination’s picture in the menu and At a glance until those photos arrive.

```text
Photo {n} of {total}: lf-{key}-1, campus life. Follow the brief.
The lead Sri Lankan student walks and talks with one or two classmates on campus, with {campus} behind them.
- Seen from the thighs up, at eye level, about 50 mm at f/2.8: faces critically sharp, the background softly out of focus.
- The tallest head is about one sixth of the image height.
- Late-morning or early-afternoon daylight, fresh greens, clean warm whites.
- A different lime or crimson accent piece from the other photos.
- Wide landscape. Keep every head and hand inside the middle 84% of the height, so the photo can be cropped to 16:9.
```

### Campus life 2: `lf-<key>-2`

Campus life.

```text
Photo {n} of {total}: lf-{key}-2, campus life. Follow the brief.
A small group studies together at an outdoor table or in a bright library corner, with paper notes and books, not only laptops. A different lead person from photo {c1}.
- Seen from the thighs up, at eye level, about 50 mm at f/2.8: faces critically sharp, the background softly out of focus.
- The tallest head is about one sixth of the image height.
- Late-morning or early-afternoon daylight, fresh greens, clean warm whites.
- A different lime or crimson accent piece from the other photos.
- Wide landscape. Keep every head and hand inside the middle 84% of the height, so the photo can be cropped to 16:9.
```

### City life: `lf-<key>-3`

Campus life.

```text
Photo {n} of {total}: lf-{key}-3, city life near campus. Follow the brief.
Two students in a typical street, market, café terrace or tram stop in {city}. A different lead person from the earlier photos.
- Seen from the thighs up, at eye level, about 50 mm at f/2.8: faces critically sharp, the background softly out of focus.
- The tallest head is about one sixth of the image height.
- Late-morning or early-afternoon daylight, fresh greens, clean warm whites.
- A different lime or crimson accent piece from the other photos.
- Wide landscape. Keep every head and hand inside the middle 84% of the height, so the photo can be cropped to 16:9.
```

### Landscape: `scene-<key>`

The top of its page, and its home hero scene (with the cut-out).

```text
Photo {n} of {total}: scene-{key}, the landscape for the top of its page and its home hero scene. Follow the brief.
{View}, in {light}. No person close enough to see a face.
Layout, like the reference landscapes (the website puts a large white title over the upper centre):
- a calm, simple sky across the upper centre;
- the landmark in the middle distance, right of centre;
- water or open ground across the lower half;
- a branch with leaves framing the top-left corner, and rocks, grass or foliage in the bottom-left corner.
Eye level from a riverbank or harbourside, about 35 mm at f/8, sharp from front to back. Rich but natural colour, with detail kept in the sky and around the sun.
Wide landscape. Keep the landmark, the horizon and the branch inside the middle 84% of the height, so the photo can be cropped to 16:9.
```

### At a glance, day: `dest-<key>-light`

The At a glance section in the light theme.

```text
Photo {n} of {total}: dest-{key}-light, At a glance in daylight (Lime Fusion). Follow the brief.
A campus with {campus}. Two or three students walk or talk in the right third of the frame.
- The left 45% is calm and low in detail (a soft path, lawn, wall or water), pale and airy, close to off-white #FAFAF6: the website's text sits there.
- The top 15% and the bottom 20% are quiet too.
- Medium-wide, never a close-up: people are seen from about the knees up, and the tallest head is about one sixth of the image height.
- About 35 mm at f/5.6, focus on the nearest face.
- Late-morning daylight in open shade, a gentle green-gold bounce from the grass, fresh greens, clean warm whites, no blown highlights.
Landscape 3:2.
```

### At a glance, evening: `dest-<key>-dark`

The At a glance section in the dark theme.

```text
Photo {n} of {total}: dest-{key}-dark, the evening twin of photo {day} (Crimson × Midnight).
Edit photo {day}: keep exactly the same place, the same people in the same clothes, the same viewpoint and framing. Change only the time and the light:
- blue hour, with one warm key light from lamps or lit windows;
- cool midnight-slate shadows (#151D23) that keep their detail;
- crimson is the only strong colour;
- the calm left side becomes a soft, dark slate close to #14181C;
- fine low-light grain, like ISO 800, with faces still sharp.
Landscape 3:2.
```

### Hero cut-out (optional): `students-<key>`

Its home hero scene, with the landscape. Only two hero places are free: make this only for the destinations you choose for the hero.

```text
Photo {n} of {total}: students-{key}, the cut-out for the home hero. Follow the brief.
Two university students walk towards the camera side by side, turned slightly towards each other mid-conversation: one Sri Lankan, the other an international classmate. One holds books or a notebook against the chest, both wear backpacks, and one gestures while talking.
Framing, exactly like the reference cut-out:
- seen from mid-thigh up, with the bottom edge crossing the thighs;
- together they fill about 90% of the width, centred;
- the top of the taller head is just below the top edge (2 to 4% of the height);
- each head, from the top of the hair to the chin, is a quarter of the image height.
About 50 mm at f/8, both sharp. Soft daylight from the same side and with the same warmth as the landscape, photo {land}.
Background: transparent (a PNG with no background). If you can't make it transparent, use a plain, even mid-grey (#8C949C) with no floor, shadow or vignette. Clean edges on every hair strand, and clear gaps between arms and bodies.
Landscape 3:2.
```

### Page header (optional): `page-<key>`

The top of its page. Without it, the page uses Europe’s landscape.

```text
Photo {n} of {total}: page-{key}, the landscape for the top of its page. Follow the brief.
{View}, in {light}. No person close enough to see a face.
Layout, like the reference landscapes (the website puts a large white title over the upper centre):
- a calm, simple sky across the upper centre;
- the landmark in the middle distance, right of centre;
- water or open ground across the lower half;
- a branch with leaves framing the top-left corner, and rocks, grass or foliage in the bottom-left corner.
Eye level from a riverbank or harbourside, about 35 mm at f/8, sharp from front to back. Rich but natural colour, with detail kept in the sky and around the sun.
Wide landscape. Keep the landmark, the horizon and the branch inside the middle 84% of the height, so the photo can be cropped to 16:9.
```

## Destination cards

| Key | Destination | Best-known view | Light | Campus look | Clothes | City-life photo |
|---|---|---|---|---|---|---|
| `us` | The United States | The Boston skyline across the Charles River, with the Longfellow Bridge | Golden late afternoon, early autumn | Red-brick halls with white window frames, tall oaks and maples | Light jackets, knitwear and scarves | Boston |
| `my` | Malaysia | The Kuala Lumpur skyline with the twin towers, seen across the lake in the park below them | Soft golden late afternoon after a tropical shower | Modern white and glass buildings with covered walkways, palms and rain trees, lush tropical greens | Light, breathable cotton; long sleeves and a headscarf for some | Kuala Lumpur |
| `sg` | Singapore | The Marina Bay skyline seen across the water from the waterfront promenade | Golden late afternoon under a clear tropical sky | Modern open buildings with planted terraces, covered walkways and tropical trees | Light cotton and linen, sneakers | Singapore |
| `ae` | The United Arab Emirates | The Dubai skyline seen across the Dubai Water Canal | Warm late afternoon, clear sky with a soft desert haze | Sand-coloured modern buildings with shaded courtyards, palms and geometric screens | Light, modest clothes: long sleeves and loose trousers, an abaya or a headscarf for some | Dubai |
| `jp` | Japan | The Sumida River in Tokyo with the Skytree in the distance and cherry trees along the bank | Soft spring late afternoon, early April | Low modern brick and concrete buildings, ginkgo and cherry trees, tidy stone paths | Light spring jackets and cardigans | Tokyo |
| `kr` | South Korea | The Seoul skyline with the tower on Namsan, seen across the Han River | Clear golden late afternoon, early autumn | Granite and red-brick buildings on a hillside, ginkgo trees turning gold | Light jackets and knitwear | Seoul |
| `cn` | China | The Pudong skyline in Shanghai, seen across the Huangpu River from the Bund | Clear late afternoon, early autumn | Wide avenues lined with plane trees, red-brick and stone buildings with traditional tiled roofs, lakeside paths | Light jackets and knitwear | Shanghai |
| `in` | India | The curve of Marine Drive in Mumbai, seen across the bay | Warm golden late afternoon in the dry season | Red-brick and sandstone buildings with arched verandas, wide lawns, banyan and flame trees | Light cotton shirts, kurtas and long skirts | Bengaluru |
| `ie` | Ireland (Europe) | Dublin's Ha'penny Bridge over the River Liffey, seen from the quay | Soft late afternoon after rain, early autumn | Grey stone and red-brick buildings around cobbled squares, mature trees | Rain jackets, knitwear and scarves | Dublin |
| `de` | Germany (Europe) | The old bridge and old town of Heidelberg across the Neckar, the castle on the hillside | Golden late afternoon, early October | Sandstone and modern glass buildings, linden trees, bicycles | Light jackets and knitwear | Berlin |
| `nl` | The Netherlands (Europe) | Gabled canal houses in Amsterdam along a canal, seen from a bridge | Soft late afternoon, early autumn | Modern brick and glass buildings beside canals, rows of bicycles, plane trees | Rain jackets and knitwear | Amsterdam |
| `fr` | France (Europe) | The Seine and its stone bridges in Paris, seen from the quay near the Île de la Cité | Golden late afternoon, early autumn | Honey-coloured stone buildings with tall windows, courtyards with plane trees | Light coats and knitwear | Paris |
| `it` | Italy (Europe) | The Ponte Vecchio across the Arno in Florence | Warm golden late afternoon, late September | Terracotta and ochre buildings with arcades, stone courtyards, cypress trees | Light jackets and linen shirts | Milan |
| `se` | Sweden (Europe) | The old town waterfront of Stockholm, seen across the water | Soft golden late afternoon, late August | Red-brick and pale timber buildings, birch trees, wide lawns | Light jackets and knitwear | Stockholm |
| `fi` | Finland (Europe) | Helsinki's South Harbour with the white cathedral above the city | Clear late afternoon, early September | Modern light-brick and timber buildings among pines and birches | Light jackets and knitwear | Helsinki |
| `dk` | Denmark (Europe) | The coloured townhouses of Nyhavn in Copenhagen along the canal | Golden late afternoon, early September | Red-brick buildings, bicycles, lime trees | Rain jackets and knitwear | Copenhagen |
| `no` | Norway (Europe) | The wooden wharf houses of Bergen across the harbour, mountains behind | Soft late afternoon, late August | Modern glass and timber buildings, birch trees, mountain views | Rain jackets, fleeces and knitwear | Oslo |
| `hu` | Hungary (Europe) | The Danube in Budapest with the Chain Bridge and the castle hill | Golden late afternoon, September | Neoclassical stone buildings, leafy courtyards, chestnut trees | Light jackets | Budapest |
| `pl` | Poland (Europe) | Wawel Castle in Kraków, seen across the Vistula | Golden late afternoon, early October | Red-brick Gothic and modern buildings beside a leafy park, chestnut trees | Light coats and knitwear | Kraków |
| `es` | Spain (Europe) | The old town and cathedral of Salamanca across the Tormes, with the Roman bridge | Warm golden late afternoon, early October | Golden sandstone buildings, cloisters, orange trees | Light jackets and linen | Madrid |
| `lv` | Latvia (Europe) | The spires of Riga's old town across the Daugava | Golden late afternoon, September | Art nouveau and modern buildings, linden trees, parks | Light jackets and knitwear | Riga |
| `lt` | Lithuania (Europe) | Vilnius old town and its church towers, seen across the Neris | Golden late afternoon, September | Baroque courtyards with arcades and modern glass buildings, maple trees | Light jackets and knitwear | Vilnius |
| `cy` | Cyprus (Europe) | The Limassol seafront and marina, seen across the water | Warm late afternoon, October | White and sand-coloured modern buildings, shaded courtyards, olive trees and palms | Light cotton and linen | Limassol |
| `mt` | Malta (Europe) | Valletta's skyline and bastions, seen across the harbour | Warm golden late afternoon, October | Honey-coloured limestone buildings, shaded courtyards, palms | Light cotton and linen | Valletta |
| `ch` | Switzerland (Europe) | The Limmat in Zurich with the old town's church towers | Clear golden late afternoon, September | Stone and modern glass buildings on a hillside, lake views, linden trees | Light jackets and knitwear | Zurich |
| `at` | Austria (Europe) | The domed church on Karlsplatz in Vienna, seen across its reflecting pool | Golden late afternoon, October | Grand stone buildings with arcaded courtyards, chestnut trees | Light coats and knitwear | Vienna |
