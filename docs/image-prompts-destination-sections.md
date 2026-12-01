# Photo prompts: destination section photos (v1.22)

The owner asked to make each destination page as attractive as the home page, with photos like its sections. Each destination page now has two optional photo places, made in the home page's two styles:

| Place on its page | Slot names | Like the home page's | What it shows |
|---|---|---|---|
| **Student guide**, behind the eight topic cards | `life-<key>-light`, `life-<key>-dark` | Student stories | A still life with no people: a desk by a window, with a few things that say the destination |
| **For parents and guardians**, beside the answers | `family-<key>-light`, `family-<key>-dark` | For parents | A Sri Lankan family at home, planning the move together |

`-light` is the daytime photo (**Lime Fusion**, for the light theme); `-dark` is its evening twin (**Crimson × Midnight**, for the dark theme). Make both, or neither: the site needs the pair. Until a destination has them, its page shows those parts without a photo, as it does today.

There are 31 destinations, so 124 photos in all. Start with the destinations you promote most.

## How to make them in ChatGPT

1. **One chat per destination.** Attach the reference photos: the home page's Student stories photos (`assets/bg/stories-light.webp`, `assets/bg/stories-dark-2000w.jpg`) and its For parents photos (`assets/bg/parents-light.webp`, `assets/bg/parents-dark.webp`), plus one campus photo of the destination (`assets/lf-<key>-1.webp`).
2. **Paste the brief** (below), filled in for the destination. ChatGPT replies "Ready".
3. **Paste the four prompts one at a time**, in order. Photos 2 and 4 are edits of photos 1 and 3, so wait for each.
4. **Check each at full size:** hands, faces, glasses, the cup and the papers, and that there is no lettering anywhere.
5. **Download** each at the highest quality.

## After ChatGPT

1. **Upscale 2×** with [Upscayl](https://upscayl.org), with a model meant for photos. ChatGPT's 1,536 × 1,024 becomes 3,072 × 2,048, which is sharp across the section. No crop is needed: the photos are 3:2.
2. **Name the files** by slot, for example `life-jp-light.png`, `life-jp-dark.png`, `family-jp-light.png` and `family-jp-dark.png`.
3. **Add them** in the admin: Photos (add many at once: files named by slot go to their place), or the destination's Photos tab › Student guide background / For parents background. The admin asks you to measure the heads in the family photos, so no one looks larger than in the home hero. Or send them to Claude Code to install with `node tools/install-photos.js`.

## Message 1: the brief

```text
I'm making photographs for edventure, an honest study-abroad guide for students and families in Sri Lanka. In this chat you'll make four photos for the {Name} page of the website, one at a time, when I ask. Don't make an image yet: read this brief and reply "Ready".

REFERENCES. The attached photos are from the current website. Match their look exactly: light, colour grade, lens look, sharpness, realism and level of detail. Use them for the look only. Never copy their people, faces, objects or layout.

DESTINATION: {Name}. Things that hint at it on the desk: {cues}. Its city: {city}.

THE TWO STYLES
- Day (Lime Fusion): late-morning daylight in open shade, a gentle green-gold bounce, fresh greens and sage (#B8D856), clean warm whites, off-white surfaces close to #FAFAF6. Airy, calm, optimistic.
- Evening (Crimson × Midnight): blue hour outside, one warm key light from a lamp, cool midnight-slate shadows (#151D23) that keep their detail, crimson (#E7474B) the only strong colour, calm areas close to dark slate #14181C. Fine low-light grain, like ISO 800, with everything still sharp.

FOR EVERY PHOTO
- A real photograph, never an illustration, painting or 3D render. Full-frame camera, prime lens, shot from RAW.
- Ultra-sharp and crisp, with real fine detail that holds up when zoomed in: fabric weave, paper fibre, wood grain, ceramic glaze, hair strands, catchlights. No softness, smudging or smoothing.
- True-to-life colour with a neutral white balance: whites are clean white, never yellow, orange or sepia. No haze.
- No readable text anywhere: no lettering on papers, maps, screens, cups, books or signs, no logos, flags, crests, watermarks or captions. Maps show only lines and shapes.
- Avoid: HDR look, oversaturation, over-sharpening halos, extra or fused fingers, warped faces, glasses or objects, tilted horizons, heavy vignettes, lens flare.
- Size: landscape 3:2, the largest size you can make, at the highest quality.
```

## The four prompts

### Photo 1: `life-{key}-light`, the Student guide, day

```text
Photo 1 of 4: life-{key}-light, a still life for the Student guide, in daylight (Lime Fusion). Follow the brief.
A pale oak desk by a bright window, seen from slightly above. On it, arranged loosely in the RIGHT 55% of the frame: an open notebook with a pencil, a folded paper map of {city} with only lines and no text, a red thread laid across the map between two pins like a travel route, a cup of Ceylon tea on a saucer, and {cues}. A sage or lime cloth or leaf adds one fresh green note.
- The LEFT 45% is calm and almost empty: soft off-white linen or the bare pale desk, close to #FAFAF6, with no objects. The website's heading sits there.
- The top 15% and bottom 25% are quiet too; the objects sit a little above the middle.
- No people, no hands.
- About 50 mm at f/5.6, the map and the cup in sharp focus, a gentle falloff towards the edges.
Landscape 3:2.
```

### Photo 2: `life-{key}-dark`, the Student guide, evening

```text
Photo 2 of 4: life-{key}-dark, the evening twin of photo 1 (Crimson × Midnight).
Edit photo 1: keep exactly the same desk, the same objects in the same places, the same viewpoint and framing. Change only the time and the light:
- blue hour outside the window, and one warm desk lamp out of frame on the right as the key light;
- cool midnight-slate shadows (#151D23) that keep their detail;
- the red thread is the only strong colour;
- the calm left side becomes a soft, dark slate close to #14181C;
- fine low-light grain, like ISO 800, with the map and the cup still sharp.
Landscape 3:2.
```

### Photo 3: `family-{key}-light`, For parents, day

```text
Photo 3 of 4: family-{key}-light, a family planning together, in daylight (Lime Fusion). Follow the brief.
A Sri Lankan family at home in Sri Lanka, at the dining table by a bright window: a mother and a father in their late forties or fifties, and their son or daughter, about 18, who is planning to study in {Name}. They lean in together over an open laptop (its screen softly out of focus, a map with no text) and a few printed pages, mid-conversation, warm and hopeful, nobody looking at the camera. Cups of tea on the table, and {cues} beside the papers.
- The family sits in the LEFT 45% of the frame. The RIGHT 55% is calm and low in detail (a pale wall, a soft curtain, window light), close to off-white #FAFAF6: the website's answers sit over it.
- Seen from about the waist up, seated. The tallest head, from the top of the hair to the chin, is about one sixth of the image height. Never a close-up.
- Clothes modest and everyday for Sri Lanka: cotton shirts, a saree or a kurta top, cream, oat and navy, one sage or lime piece and at most one crimson piece. No logos.
- Skin clean and healthy, like a lightly retouched editorial portrait, with fine natural texture. Never plastic, waxy or airbrushed. Natural hands with five fingers.
- About 35 mm at f/4, focus on the nearest face, the background softly out of focus.
Landscape 3:2.
```

### Photo 4: `family-{key}-dark`, For parents, evening

```text
Photo 4 of 4: family-{key}-dark, the evening twin of photo 3 (Crimson × Midnight).
Edit photo 3: keep exactly the same family, the same clothes, the same table, the same viewpoint and framing. Change only the time and the light:
- evening at home: blue hour in the window, one warm pendant lamp above the table as the key light, the laptop's soft glow on their faces;
- cool midnight-slate shadows (#151D23) that keep their detail;
- crimson is the only strong colour;
- the calm right side becomes a soft, dark slate close to #14181C;
- fine low-light grain, like ISO 800, with faces still sharp.
Landscape 3:2.
```

## Destination cards

Fill in the brief with the destination's line. `{key}` is the slot's short name; `{cues}` are everyday things with no lettering.

| Key | Name | City | Cues for the desk |
|---|---|---|---|
| uk | the United Kingdom | London | a cream and navy tartan scarf, and a folded black umbrella |
| au | Australia | Sydney | a pair of sunglasses, and a sprig of eucalyptus |
| nz | New Zealand | Wellington | a sprig of silver fern, and a knitted wool beanie |
| ca | Canada | Toronto | a maple leaf turning red, and a pair of knitted mittens |
| europe | Europe | Vienna | a small brass compass, and a sprig of lavender |
| us | the United States | Boston | an autumn maple leaf, and a plain paper coffee cup with no logo |
| my | Malaysia | Kuala Lumpur | a small orchid in a glass, and a woven rattan coaster |
| sg | Singapore | Singapore | a sprig of orchid, and a small bamboo steamer lid |
| ae | the United Arab Emirates | Dubai | a few dates in a small brass dish, and a sand-coloured scarf |
| jp | Japan | Tokyo | a sprig of cherry blossom, and a small ceramic tea bowl |
| kr | South Korea | Seoul | a golden ginkgo leaf, and a small celadon cup |
| cn | China | Shanghai | a blue-and-white porcelain teacup, and a red paper-cut ornament with no characters |
| in | India | Mumbai | a few marigold flowers, and a small brass cup |
| ie | Ireland | Dublin | a sprig of heather, and a cream knitted wool scarf |
| de | Germany | Heidelberg | a pretzel on a small plate, and a bicycle bell |
| nl | the Netherlands | Amsterdam | a few tulips, and a bicycle bell |
| fr | France | Paris | a croissant on a small plate, and a sprig of lavender |
| it | Italy | Florence | a small espresso cup, and a lemon with its leaf |
| se | Sweden | Stockholm | a cinnamon bun, and a birch twig |
| fi | Finland | Helsinki | a birch twig, and a pair of knitted mittens |
| dk | Denmark | Copenhagen | a cinnamon pastry, and a knitted scarf |
| no | Norway | Bergen | a pine sprig, and a patterned knitted mitten |
| hu | Hungary | Budapest | a few small red paprika peppers, and a porcelain cup |
| pl | Poland | Kraków | a small piece of amber, and a sprig of rowan berries |
| es | Spain | Salamanca | an orange, and a small terracotta dish of olives |
| lv | Latvia | Riga | a sprig of rye, and an amber bead |
| lt | Lithuania | Vilnius | a few amber stones, and a folded linen cloth |
| cy | Cyprus | Limassol | a small bowl of olives, and an olive sprig |
| mt | Malta | Valletta | a piece of honey-coloured limestone, and an olive sprig |
| ch | Switzerland | Zurich | a square of dark chocolate, and a sprig of edelweiss |
| at | Austria | Vienna | a small coffee cup on a tray with a glass of water, and a few chestnuts |

## If a photo isn't right

- **Objects too far left:** "Move every object into the right half; keep the left 45% empty and calm, as before."
- **Text appeared:** "Remove all lettering from the papers, the map and the screen; keep everything else."
- **People too large:** "Step back: show the family from the waist up, the tallest head about one sixth of the height; keep everything else."
- **Not sharp enough:** "Make the same photo again, sharper and crisper, with fine detail in fabric, paper and faces, and no smoothing. Keep everything else the same."
- **The evening one changed the scene:** "Start again from photo 1 (or 3) and change only the light, exactly as described."
