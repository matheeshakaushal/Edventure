# edventure image prompt pack (Edition 2: ultra quality)

Copy-ready prompts for every photograph the website can replace, for **Gemini** (Nano Banana Pro) and **ChatGPT**. They follow edventure Brand Guidelines 2.0, the two brand photo styles and the website's people scale. They are written for the highest image quality the tools can give, with micro-detail that holds up at a 100% and 200% crop.

**What's new in Edition 2**

- One complete prompt per style ([§5](#5-the-prompts)). Paste it and replace one line with the scene for your slot.
- People scale: every scene says how large a head should be in the frame, so new photos match the hero portraits ([§3](#3-people-scale)).
- A quality workflow with ready follow-up prompts: detail pass, fixes, 4K pass ([§8](#8-quality-workflow)).
- Tool settings that actually raise resolution, and what prompt words can and cannot do ([§2](#2-tool-settings-for-top-quality)).

The hero images change only when the owner asks (v1.7 replaced the student cut-outs) and are not in this pack. Their old briefs are kept as a record in the appendix. A **new** destination's hero images (a landscape and a student cut-out for a destination that has no scene yet) are in [§6c](#6c-new-destinations-v117).

---

## Contents

1. [Quick start](#1-quick-start)
2. [Tool settings for top quality](#2-tool-settings-for-top-quality)
3. [People scale](#3-people-scale)
4. [Brand look in one page](#4-brand-look-in-one-page)
5. [The prompts](#5-the-prompts)
6. [Scenes: section backgrounds](#6-scenes-section-backgrounds)
   - [6b. Destination pages](#6b-destination-pages-v116)
   - [6c. New destinations](#6c-new-destinations-v117)
7. [Scenes: destination gallery](#7-scenes-destination-gallery)
   - [7b. Student story photos](#7b-student-story-photos-real-students-only)
8. [Quality workflow](#8-quality-workflow)
9. [Fixes](#9-fixes)
10. [Review checklist](#10-review-checklist)
11. [Export and replace](#11-export-and-replace)
12. [Using the images responsibly](#12-using-the-images-responsibly)
13. [Appendix: hero briefs (record only)](#13-appendix-hero-briefs-record-only)

---

## 1. Quick start

1. Pick the slot you want to replace ([§6](#6-scenes-section-backgrounds) or [§7](#7-scenes-destination-gallery)). Note its style, ratio and head size.
2. Copy the **Lime Fusion** or **Crimson × Midnight** prompt ([§5](#5-the-prompts)). Replace the `SCENE:` line with the slot's scene, and set the ratio on the last line.
3. In Gemini, choose the Pro image model, the slot's aspect ratio and **4K** ([§2](#2-tool-settings-for-top-quality)). Attach the reference images listed in [§5](#5-the-prompts).
4. Generate four to eight versions. Keep the most natural one, not the most dramatic one.
5. Run the quality workflow ([§8](#8-quality-workflow)): detail pass, fixes, 4K pass.
6. Check it at 100% and 200% against [§10](#10-review-checklist).
7. Save the master and a site copy ([§11](#11-export-and-replace)), then ask Claude Code to import it.

---

## 2. Tool settings for top quality

**Prompt words do not add pixels.** "8K", "ultra HD" or "high resolution" in a prompt can make a result look crisper, but the number of pixels is set by the tool's size setting. The prompt controls detail and realism; the setting controls resolution. Use both.

**Gemini (recommended for final images).** Use the Pro image model (Nano Banana Pro, built on Gemini 3 Pro Image) in the Gemini app or Google AI Studio.

- Set the output to **4K** where offered (about 4096 px on the long side), or 2K if 4K is not available on your plan.
- Set the aspect ratio in the tool (3:2, 4:3 or 16:9 for the slots in this pack) as well as in the prompt.
- Attach references: the brand guide pages for the style, and for a set, an approved image from the same set ([§5](#5-the-prompts)).

**ChatGPT (good for drafts and refining).** The ChatGPT app makes images of about 1.5 megapixels (about 1536 × 1024 in 3:2), which is below the size the website needs for a sharp result on large screens.

- Use it to explore scenes and compositions, and for edit passes.
- For the final image, take the approved draft to Gemini Pro and run the 4K pass ([§8](#8-quality-workflow), step 5).
- With API access, OpenAI's image API offers sizes up to 3840 × 2160.

**Always check the file.** After downloading, check the pixel size (on a Mac: Get Info; on Windows: Properties, Details). Aim for **at least 2400 px wide** for backgrounds and **1920 px wide** for gallery photos.

**Avoid generic upscalers.** They paint invented texture onto skin and fabric. If a file is too small, use the 4K pass in Gemini Pro instead. If you must upscale, use the gentlest setting and recheck faces and hands at 100%.

*Tool details checked in November 2026: [TechCrunch on Nano Banana Pro](https://techcrunch.com/2025/11/20/google-releases-nano-banana-pro-its-latest-image-generation-model), [Nano Banana Pro resolution tiers](https://docs.krea.ai/user-guide/features/nano-banana-pro.md), [OpenAI image sizes](https://developers.openai.com/api/docs/guides/image-prompting.md), [ChatGPT app resolution report](https://community.openai.com/t/image-generation-resolution-control-in-codex-chatgpt-app-web-broken-since-mid-june/1407532). These change often, so trust what the tool shows you.*

---

## 3. People scale

The hero portraits are the standard for people size across the website (owner decision, v1.6). The site draws each section photo so a head comes out the same height as a head in the hero, about 160 px on a laptop and 64 px on a phone.

That works best when a head (top of the hair to the chin) is **about 15 to 17% of the photo's height**:

- **Larger heads** (close portraits) make the site draw the photo small, so it no longer fills its section.
- **Smaller heads** (distant people) make the site draw it large, and the section's height caps it, so people end up smaller than in the hero.

| Framing | Head as share of frame height | Use for |
|---|---|---|
| Three-quarter length (knees up), one person | 15-17% | Why edventure, Already working |
| Thigh-up, two or three people | 16-18% | Starting point pairs and groups, gallery |
| Seated group at a table, 35 mm | 14-16% | Graduate group, For parents, gallery tables |
| Waist-up portrait | 22-28%: **too close** | Do not use for backgrounds |

Every scene in [§6](#6-scenes-section-backgrounds) and [§7](#7-scenes-destination-gallery) already states its head size and framing. After replacing a photo, measure the head share and update `--head` for that section in `styles.css` ([§11](#11-export-and-replace)).

---

## 4. Brand look in one page

| | Value | How it shows up in photos |
|---|---|---|
| Crimson | `#E7474B` (Deep Red `#C92F3C`) | One accent per frame: scarf, jumper, backpack, umbrella, notebook. Never a red cast over the whole image. |
| Lime | `#B8D856` (light `#E4F68A`) | Fresh foliage, a lime notebook, sage or lime knitwear, green-gold bounce light in daylight. |
| Slate | `#252B31` (midnight `#151D23`) | Dark jackets, shadows, evening skies, stone in shade. |
| Page tones | Light page `#FAFAF6`, light inset `#EFF2ED`, dark page `#14181C`, dark inset `#1B2025` | Each background's calm side sits close to its section's tone, so the fade is invisible ([§6](#6-scenes-section-backgrounds) names the tone per slot). |
| Motif | Route lines and nodes | Paths, walkways, bridges and riverbanks that lead the eye. Never drawn into the photo. |
| Mood | Clear, honest, encouraging | Real campus life, families planning together, quiet confidence. Not luxury, not hype. |

**Two photo styles** (brand guide pages 14-16)

- **Lime Fusion (LF):** daylight, fresh and optimistic, open shade or filtered sun. Used for light-theme backgrounds and the destination gallery.
- **Crimson × Midnight (CM):** evening, calm and cinematic, one motivated warm key, crimson as the only strong colour. Used for dark-theme backgrounds and the booking section.

**Cast and wardrobe.** Most visitors are Sri Lankan students and families.

- **People:** lead subjects are students aged 18 to 30 of Sri Lankan and wider South Asian heritage, with a natural mix of other international students. Parents in their 40s or 50s. Mix body types, hair textures and heights. Glasses, hijabs and everyday jewellery are welcome where natural.
- **Clothing:** contemporary, modest, everyday campus clothes, layered for each destination's climate. Per frame: one lime or sage piece, at most one crimson piece, the rest neutral (cream, oat, denim, charcoal, navy, slate). No brand names or logos on clothes, bags, laptops or cups.
- **Expressions:** thoughtful, curious, relieved, quietly confident, laughing with friends. No exaggerated poses.
- **Across the set:** never reuse the same face in different slots.

---

## 5. The prompts

Paste one of these as a single message. Replace the `SCENE:` line with your slot's scene from [§6](#6-scenes-section-backgrounds) or [§7](#7-scenes-destination-gallery), and set `RATIO` on the last line. Do not shorten the rest: each line adds detail.

**References to attach (Gemini, or ChatGPT with uploads)**

- Brand guide page 15 (Lime Fusion) or page 16 (Crimson × Midnight), as a style reference.
- For a set (light and dark of the same slot, or the three Starting point tabs), the approved image from that set, so the grade and lens look match.
- Add this sentence when you attach references: *"Use the attached images only as a reference for colour grade, light quality, lens look and realism. Do not copy their people, faces or layout."*

### Lime Fusion (daylight)

```text
Create a photograph for the edventure website, an honest study-abroad guide for students
and families in Sri Lanka.

SCENE: [paste the scene for your slot here]

CAPTURE: Editorial documentary photograph of a real, unstaged moment. Shot on a Sony
Alpha 1 II full-frame camera with a Sony G Master prime lens at the focal length and
aperture named in the scene, from RAW, developed in a 16-bit workflow with true-to-life
colour and exported in sRGB. Critically sharp at the focal plane, focus exactly on the
nearest eye of the main subject, with natural optical fall-off and smooth, round bokeh.
Native high resolution with real micro-detail that holds up at a 100% and 200% crop.

MICRO-DETAIL: Real, unretouched skin with visible pores, fine vellus hair, subtle tone
variation, natural under-eye texture and small natural marks. Individually defined
eyelashes and eyebrow hairs, iris fibre detail, clear catchlights that match the light
source. Hair with individual strands, flyaways and natural separation at the edges.
Clothing with visible weave, knit stitches, wool fibres, seams, stitching, buttons and
zips, and natural creases. Props with paper grain, page edges, worn corners, a matte
laptop lid and ceramic glaze. Surroundings with stone grain and mortar lines, brick
texture, bark, leaf veins, individual grass blades and true glass reflections.

LIGHT AND COLOUR (Lime Fusion): Late-morning or early-afternoon daylight in open shade
or filtered sun, with realistic sky fill and a gentle green-gold bounce from grass and
leaves. One dominant light direction, soft natural fill, true contact shadows under feet
and props, gentle subsurface glow on backlit ears and fingers. Fresh, believable greens
and one lime or sage accent (#B8D856, #E4F68A); at most one crimson accent (#E7474B);
everything else neutral: cream, oat, denim, charcoal slate (#252B31). Clean whites that
keep their detail, slightly warm (#FAFAF6), never blue. True, warm skin tones.

TONAL FINISH: Natural high dynamic range in a standard-dynamic-range image: highlight
detail kept in sky, windows and white fabric, shadows lifted gently, natural midtone
contrast, no clipping, no crushed blacks, fine organic grain like ISO 100-200.

RULES: No readable text, signs, logos, brand marks, university names, crests or flags
with text anywhere in the frame. No watermark, border, caption or frame.

AVOID: plastic or waxy skin, beauty retouching, airbrushing, smoothing, over-sharpening,
halos, HDR look, fluorescent or neon greens, oversaturated colour, flat diffuse light,
lost detail in white clothing, fixed or wide stock-photo smiles, everyone looking at the
camera, illustration, painting, 3D render, CGI look, doll-like or identical faces, the
same face repeated, extra or missing fingers, fused or bent hands, warped glasses,
mismatched earrings, floating objects, impossible shadows, warped or melting
architecture, gibberish lettering, lens-flare streaks, fisheye distortion, tilted
horizon, heavy vignette.

OUTPUT: Photorealistic, the highest resolution available, aspect ratio RATIO, landscape,
no borders.
```

### Crimson × Midnight (evening)

```text
Create a photograph for the edventure website, an honest study-abroad guide for students
and families in Sri Lanka.

SCENE: [paste the scene for your slot here]

CAPTURE: Editorial documentary photograph of a real, unstaged moment. Shot on a Sony
Alpha 1 II full-frame camera with a Sony G Master prime lens at the focal length and
aperture named in the scene, from RAW, developed in a 16-bit workflow with true-to-life
colour and exported in sRGB. Critically sharp at the focal plane, focus exactly on the
nearest eye of the main subject, with natural optical fall-off and smooth, round bokeh.
Native high resolution with real micro-detail that holds up at a 100% and 200% crop.

MICRO-DETAIL: Real, unretouched skin with visible pores, fine vellus hair, subtle tone
variation, natural under-eye texture and small natural marks. Individually defined
eyelashes and eyebrow hairs, iris fibre detail, clear catchlights that match the light
source. Hair with individual strands, flyaways and natural separation at the edges.
Clothing with visible weave, knit stitches, wool fibres, seams, stitching, buttons and
zips, and natural creases. Props with paper grain, page edges, worn corners, a matte
laptop lid and ceramic glaze. Surroundings with stone grain and mortar lines, brick
texture, wet paving, bark and true glass reflections.

LIGHT AND COLOUR (Crimson x Midnight): Blue hour or early evening. One motivated warm
key light from a window, a lamp or a low sun, with ambient fill about one to two stops
lower; a subtle edge light only where the scene explains it. Cool midnight-slate
shadows (#151D23, #252B31) that keep their detail. Crimson (#E7474B, #C92F3C) is the only
saturated colour, on one garment or object; everything else is cool neutral. Skin keeps
its natural colour with no colour cast. A gentle natural vignette.

TONAL FINISH: Natural high dynamic range in a standard-dynamic-range image: detail kept
in lit windows and lamps, shadows lifted gently so faces and dark clothing keep texture,
natural midtone contrast, no clipping, fine real low-light grain like ISO 800-1600.

RULES: No readable text, signs, logos, brand marks, university names, crests or flags
with text anywhere in the frame. No watermark, border, caption or frame.

AVOID: crushed blacks, colour casts on skin, a red or blue cast over the whole image,
implausible reflections, artificial-looking rim light, glowing outlines, plastic or waxy
skin, beauty retouching, smoothing, over-sharpening, halos, HDR look, oversaturated
colour, illustration, painting, 3D render, CGI look, doll-like or identical faces, the
same face repeated, extra or missing fingers, fused or bent hands, warped glasses,
mismatched earrings, floating objects, impossible shadows, warped or melting
architecture, gibberish lettering, lens-flare streaks, fisheye distortion, tilted
horizon, heavy vignette.

OUTPUT: Photorealistic, the highest resolution available, aspect ratio RATIO, landscape,
no borders.
```

**Working in one chat.** To make a matching set, keep using the same chat. After the first approved image, start the next prompt with: *"Same photographer, same camera, same grade as the approved image above, new scene:"*

---

## 6. Scenes: section backgrounds

These photos sit behind homepage sections and fade into the section colour. Each scene names:

- **subject zone:** where the people stand
- **calm zone:** soft, low in detail and close to the section tone, so the fade is invisible
- **head size:** from [§3](#3-people-scale)

Leave clear headroom: the top 15% of the frame fades away.

| Slot | Section | Style | Ratio | Head size | Subject zone | Calm zone tone |
|---|---|---|---|---|---|---|
| `why-light` | Why edventure | LF | 3:2 | 15-17% | right third | left half, `#FAFAF6` |
| `why-dark` | Why edventure | CM | 3:2 | 15-17% | right third | left half, `#14181C` |
| `path-school-light` | Starting point: after O/Ls or A/Ls | LF | 3:2 | 16-18% | centre-right | left third, `#EFF2ED` |
| `path-school-dark` | same | CM | 3:2 | 16-18% | centre-right | left third, `#1B2025` |
| `path-graduate-light` | Starting point: after a degree or HND | LF | 3:2 | 14-16% | centre-right | left third, `#EFF2ED` |
| `path-graduate-dark` | same | CM | 3:2 | 14-16% | centre-right | left third, `#1B2025` |
| `path-working-light` | Starting point: already working | LF | 3:2 | 15-17% | centre-right | left third, `#EFF2ED` |
| `path-working-dark` | same | CM | 3:2 | 15-17% | centre-right | left third, `#1B2025` |
| `parents-light` | For parents | LF | 4:3 | 14-16% | left-centre | right half, `#EFF2ED` |
| `parents-dark` | For parents | CM | 4:3 | 14-16% | left-centre | right half, `#1B2025` |
| `book-light` | Book a consultation (light theme) | LF | 16:9 | no people | right half | left half, `#FAFAF6` |
| `book` | Book a consultation (dark theme) | CM | 16:9 | no people | right half | left half, deep blue-slate |
| `stories-light` | Student stories (light theme) | LF | 16:9 | no people | right half | left half, `#EFF2ED` |
| `stories-dark` | Student stories (dark theme) | CM | 16:9 | no people | right half | left half, `#1B2025` |

On phones these images become full-width bands that fade at the top and bottom. Keep faces between 25% and 60% of the frame height, so they survive both crops.

**why-light** (LF, 3:2)
```text
SCENE: A Sri Lankan woman student, about 20, on her first morning on a university campus
abroad, standing on a stone path and looking up and slightly to the left with a calm,
hopeful smile. She holds a crimson notebook against a cream cable-knit jumper and wears a
sage canvas backpack on one shoulder. Behind her, softly out of focus, a historic stone
archway, young trees in fresh leaf and a few students walking far away. Framing:
three-quarter length from the knees up, 35mm f/2, eye level. She stands in the right third
of the frame; her head (hair to chin) is about 16% of the frame height, with her face at
about 30-35% from the top and generous headroom. The left half of the frame is bright,
soft and almost featureless sunlit stone and haze, close to warm off-white (#FAFAF6).
```

**why-dark** (CM, 3:2)
```text
SCENE: Two students, a Sri Lankan man and woman in their early twenties, walk side by
side through a stone university quadrangle at blue hour, talking and smiling, coats on;
she wears a crimson wool scarf. Warm light from a lit window on the upper left catches
their faces. Framing: thigh-up, 35mm f/1.8, eye level. Both stand in the right third of
the frame; each head is about 16% of the frame height, faces at about 30-40% from the top.
The left half is deep, quiet slate shadow (#14181C) with only a hint of stone texture.
```

**path-school-light** (LF, 3:2): after O/Ls or A/Ls
```text
SCENE: Two first-year students, about 18 or 19, a Sri Lankan woman and man, walk and
laugh across a green campus lawn on a sunny morning. She wears a lime knit jumper with
white headphones around her neck; he carries a crimson folder. Modern glass-and-timber
campus buildings behind them and students sitting on the grass far behind, softly out of
focus. Framing: thigh-up, 35mm f/2, eye level. The pair stands centre-right; each head is
about 17% of the frame height, faces at about 30-40% from the top. The left third is soft
green and pale sky, low in detail, close to a light grey-green (#EFF2ED).
```

**path-school-dark** (CM, 3:2)
```text
SCENE: Three first-year students walk out of a modern campus building in the early
evening, chatting, backpacks on. A Sri Lankan woman in a crimson jumper is nearest the
camera, mid-laugh. Warm light spills from the building's tall windows on the upper left.
Framing: thigh-up, 35mm f/1.8, eye level. The group stands centre-right; each head is about
17% of the frame height. The left third is deep slate shadow (#1B2025) with soft,
out-of-focus window glow.
```

**path-graduate-light** (LF, 3:2): after a degree or HND
```text
SCENE: Four postgraduate students in their mid-twenties work around a laptop at an
outdoor wooden table beside a modern campus building. A Sri Lankan man explains a point
with an open hand while the others listen; a lime notebook and a reusable cup on the
table (no logos, laptop screen not readable). Hills and trees far behind, softly blurred.
Framing: seated group, 35mm f/2.8, slightly above table height. The table and group sit
centre-right; each head is about 15% of the frame height, faces at about 35-45% from the
top. The left third is soft, bright foliage and sky, close to a light grey-green (#EFF2ED).
```

**path-graduate-dark** (CM, 3:2)
```text
SCENE: Postgraduate students in their mid-twenties at a long table in a campus study
space after dark. A Sri Lankan woman in a crimson cardigan leans in to point at a laptop
screen (screen content not readable), two others listening. A warm desk lamp on the upper
left, cool shadows elsewhere. Framing: seated group, 35mm f/1.8. The group sits
centre-right; each head is about 15% of the frame height. The left third is quiet slate
darkness (#1B2025) with a few soft bokeh lights.
```

**path-working-light** (LF, 3:2): already working
```text
SCENE: A Sri Lankan professional in her late twenties, smart-casual (oat blazer over a
lime knit top), stands on a campus walkway between modern buildings and autumn trees,
holding a reusable coffee cup and smiling up at the leaves, thinking about her next step.
Framing: three-quarter length from the knees up, 35mm f/2, eye level. She stands
centre-right; her head is about 16% of the frame height, face at about 30-35% from the
top. The left third is bright, soft, out-of-focus foliage and a pale building facade,
close to a light grey-green (#EFF2ED).
```

**path-working-dark** (CM, 3:2)
```text
SCENE: A Sri Lankan man in his late twenties in a charcoal overcoat and crimson scarf
walks out of a university library at dusk with a laptop bag and a thoughtful half-smile.
Warm light from the library entrance on the upper left, a few red autumn leaves on the
wet path. Framing: three-quarter length from the knees up, 35mm f/1.8, eye level. He walks
centre-right; his head is about 16% of the frame height. The left third is deep slate
shadow (#1B2025) with faint stone texture.
```

**parents-light** (LF, 4:3). For a matching pair, make it the daytime twin of the approved `parents-dark` photo: attach `parents-dark` in Gemini (Pro image model, 4K, 4:3) and send:
```text
Edit the attached photograph. Keep the same family exactly: the father, the mother and
their son, with the same faces, hair, glasses, clothing (the son's crimson jumper), poses,
expressions and hands, the laptop, the printed plan, the notebook and the table. Keep the
viewpoint, lens and framing identical. Change the scene to a bright, fresh morning at home
in soft daylight: the pendant lamp off, soft window light from the upper left, a light
warm-white wall (#FAFAF6), the potted plant with fresh lime-green leaves, warm natural wood
tones, true warm skin tones with soft, open shadows and natural catchlights from the
window. Make the right half of the frame calm and high-key: a softly blurred light wall
and window glow, very low in detail and contrast, close to light grey-green (#EFF2ED).
Keep natural skin texture with visible pores and fine hair, individual hair strands,
knit stitches in the jumper, paper grain and wood grain. No readable text on the papers
or laptop, no logos. Output at the highest resolution, 4:3.
```
Or a new scene, with the full Lime Fusion prompt:
```text
SCENE: A Sri Lankan family planning together at home on a bright morning: a father and
mother in their late 40s or early 50s and their son, about 21, sit side by side at a
wooden dining table, looking together at a printed study plan and a laptop (no readable
text). The son explains a point with an open hand; the mother smiles, reassured; the
father listens with a hand at his chin. The son wears a crimson knit jumper (the only
crimson in the frame), the mother a sage-green cotton kurta, the father a light grey
shirt; both parents wear reading glasses. A white teapot and cups, a lime notebook and a
green potted plant. Soft daylight from a large window on the upper left. Framing: seated
group, 35mm f/2.8, eye level at the table. The family sits in the left 60% of the frame;
each head (top of hair to chin) is about 15% of the frame height, faces at about 40-55%
from the top, hands and table in the lower third, no face in the bottom-left quarter (a
caption sits there). Clear headroom above heads. The right 40% is a bright, softly blurred
warm-white wall and window glow, very low in detail, close to light grey-green (#EFF2ED).
```

**parents-dark** (CM, 4:3)
```text
SCENE: The same kind of family moment in the evening: a Sri Lankan father and mother in
their 50s and their son, about 22, at a kitchen table under a warm pendant lamp, reviewing
a written study plan together (no readable text); the son wears a crimson jumper. Calm,
trusting expressions. Framing: seated group, 35mm f/2, eye level at the table. The family
sits left-centre; each head is about 15% of the frame height. The right half is quiet
slate shadow (#1B2025) with a hint of a dark window.
```

**book** (CM, 16:9)
```text
SCENE: A historic European university town at blue hour, seen across a calm canal:
stone and brick gabled buildings with warm lit windows on the right, a slender college
tower in the middle distance, an old stone bridge, an iron street lamp and a wet cobbled
embankment in the foreground. At most a few tiny, distant figures with no visible faces.
Framing: 35mm f/8, tripod, eye level, long exposure so the water is glassy. The left half
is calm: still water and deep blue-slate sky with little detail, so white text can sit
over it.
```

**book-light** (LF, 16:9). Light-theme partner of `book` (added v1.7). The best match comes from editing the approved `book` image, so the two themes share one viewpoint. Attach `book` in Gemini (Pro image model, 4K, 16:9) and send:
```text
Edit the attached photograph. Keep the exact viewpoint, lens, framing, buildings, college
tower, stone bridge, street lamp and embankment identical. Change the time of day to a
bright, fresh late morning in soft open daylight: a pale, hazy sky, a gentle green-gold
bounce from the trees, warm natural stone and brick colours, fresh lime-green spring
leaves on the trees, the street lamp off, windows unlit with soft daylight reflections,
dry cobbles. Make the left half of the frame calm and high-key: pale morning sky and a
soft mist over the still water, very low in detail and contrast, close to warm off-white
(#FAFAF6), so dark text can sit over it. Keep the top and bottom fifth of the frame soft.
Add one small crimson accent on the right side, such as a crimson-painted door. No
people, except at most two tiny distant figures on the bridge with no visible faces. Keep
full photographic micro-detail on the right: stone grain and mortar lines, brick texture,
slate roof tiles, leaded window panes, ironwork, moss on the bridge, individual cobbles,
leaf veins. No readable text, signs or logos. Output at the highest resolution, 16:9.
```
Without the reference, use the full Lime Fusion prompt with this scene (no people, so the skin and hair lines in MICRO-DETAIL do not apply):
```text
SCENE: A historic European university town beside a calm canal on a bright, fresh late
morning in soft open daylight. In the right half: warm stone and brick gabled college
buildings with leaded windows and climbing ivy, a slender stone college tower in the
middle distance, an old three-arched stone bridge, a dark green iron street lamp (off) and
a dry cobbled embankment with a few fallen leaves, fresh lime-green leaves on young trees
along the water, one crimson-painted door. No people, except at most two tiny distant
figures on the bridge with no visible faces. Framing: 35mm f/8, tripod, eye level from the
canal path, long exposure so the water is glassy. The left half is calm and high-key: a
pale morning sky and soft mist over still water, very low in detail and contrast, close to
warm off-white (#FAFAF6) and light grey-green (#EFF2ED), so dark text can sit over it; far
trees on the opposite bank only as pale, hazy shapes. The top and bottom fifth of the
frame stay soft and low in detail. No hard shadows across the left half.
```
Detail pass for a scene without people: *"Keep the composition, light and colours exactly the same. Re-render at the highest level of photographic detail: stone grain and mortar lines, brick texture, slate roof tiles, leaded window panes, ironwork, moss, individual cobbles, water ripples and leaf veins. Natural and crisp, not sharpened: no halos, nothing new. Keep the left half soft and pale."*

**stories-light** (LF, 16:9). Added v1.9; supplied and installed in v1.10. Student stories sits behind real students' own words, so this photo has **no people and no hands**: a face here would read as one of the students. The journey is told with objects instead: a map with a crimson thread between pins. Use the full Lime Fusion prompt with this scene; the skin and hair lines in MICRO-DETAIL do not apply, so replace that paragraph with the one below.
```text
SCENE: A quiet still life on a pale oak table beside a tall window in a bright Colombo
home, late morning. Everything of interest sits in the right half of the frame: a folded
paper map with no printed words at all, only soft coastline shapes and faint terrain
shading; three small brass map pins on it, joined by one fine crimson thread (#E7474B)
that traces a gentle curved route; an open notebook with blank cream pages and a pencil
resting across it; a sage-green notebook cover (#B8D856) under it; a plain luggage tag
with no writing on a cotton string; a white ceramic cup of Ceylon tea with a faint curl of
steam; a small sprig of fresh curry leaves. Soft daylight from a window on the left falls
across the table, with gentle contact shadows to the right. The left half of the frame is
calm and low in detail: a softly out-of-focus cream wall and plain linen, close to
#EFF2ED, so text can sit on it. The top 15% of the frame is plain soft wall. Camera
slightly above the table at about 35 degrees, 50 mm lens, f/2.8, focus on the pins and the
thread. No people and no hands anywhere in the frame.

MICRO-DETAIL: Paper grain and fibres, soft folds and worn corners on the map, the twist
of the thread, brushed brass on the pins, graphite sheen on the pencil, cotton weave on
the string and linen, oak grain and pores in the table, ceramic glaze with a true window
reflection, leaf veins on the curry leaves, fine steam.
```
Add to RULES: *"No readable text, letters, numbers or place names anywhere, including on the map, the tag and the notebook."* Add to AVOID: *"fake map labels, people, hands, faces."*

**stories-dark** (CM, 16:9). Dark-theme partner of `stories-light`. Edit the approved light image in the same chat, so both themes share one viewpoint:
```text
Edit the attached photograph. Keep the table, every object, their positions, the camera
viewpoint, lens and framing exactly the same. Change only the time and light: blue hour,
the window behind now deep blue-slate, and one warm brass desk lamp just out of frame on
the left as the key light, with ambient fill one to two stops lower. Cool midnight-slate
shadows (#151D23, #1B2025) that keep their detail. The sage notebook becomes charcoal
slate; the crimson thread (#E7474B) is now the only saturated colour. The tea steam
catches the lamplight. The left half of the frame stays calm and low in detail, a soft
dark slate close to #1B2025. Fine real low-light grain like ISO 800-1600, detail kept in
the lamp-lit paper. No readable text, letters, people or hands anywhere. Photorealistic,
highest resolution, 16:9, no borders.
```
Check at 100%: no letters anywhere (the map, the tag, the notebook), the thread is one clean line, the left half is calm. Save as `backgrounds/stories-light.png` and `backgrounds/stories-dark.png`.

---

## 6b. Destination pages (v1.16)

Each destination page has an "At a glance" section with a full-height photo on the right, fading into the page, the same way Why edventure works on the home page. Until these arrive, each country uses its lead gallery photo and Europe its hero landscape.

| Slot | Page | Style | Ratio | Head size | Subject zone | Calm zone |
|---|---|---|---|---|---|---|
| `dest-uk-light`, `dest-uk-dark` | United Kingdom | LF, CM | 3:2 | 15-17% | right third | left 45% |
| `dest-au-light`, `dest-au-dark` | Australia | LF, CM | 3:2 | 15-17% | right third | left 45% |
| `dest-nz-light`, `dest-nz-dark` | New Zealand | LF, CM | 3:2 | 15-17% | right third | left 45% |
| `dest-ca-light`, `dest-ca-dark` | Canada | LF, CM | 3:2 | 15-17% | right third | left 45% |
| `dest-europe-light`, `dest-europe-dark` | Europe | LF, CM | 3:2 | 15-17% | right third | left 45% |

All ten in one go (Gemini Pro image model at 4K is best for sharpness; ChatGPT returns about 1,536 px, so upscale its results 2x before sending):

```text
Create 10 photographs for the destination pages of edventure, an honest study-abroad guide
for students and families in Sri Lanka. Make them one at a time, in the order below. Before
each image, write its file name. After each one, continue with the next until all 10 are
done. Images 2, 4, 6, 8 and 10 are evening twins of the image just before them: the same
place, the same people, the same viewpoint and framing, only the time and light change.

FOR EVERY IMAGE
- Landscape 3:2, the highest resolution available (4K if offered), photorealistic.
- Layout: the people stand in the right third of the frame. The left 45% is calm and low in
  detail (soft, out-of-focus path, lawn, wall or water) so text can sit on it. Keep the top
  15% and the bottom 20% quiet too.
- People size: a medium-wide shot, never a close-up. The tallest head (top of hair to chin)
  is 15 to 17% of the image height, so people are seen from about the knees or waist up.
- People: two or three university students walking or talking naturally, at least one of
  them Sri Lankan, with international classmates. Natural, relaxed expressions, nobody
  looking at the camera. Real clothing with one crimson (#E7474B) or lime (#B8D856)
  accent, everything else cream, oat, denim and charcoal (#252B31).
- Ultra-sharp: shot on a Sony Alpha 1 II full-frame camera, 35 mm G Master prime lens at
  f/5.6, focus on the nearest face, so the people and the middle ground are critically
  sharp and the background softens only gently. Real micro-detail at a 100% and 200% crop:
  individual hair strands, eyelashes and catchlights, fabric weave and knit stitches,
  stone grain, brick and mortar lines, leaf veins, grass blades, true glass reflections.
- Skin: clean, even and healthy, like a lightly retouched editorial portrait, with fine
  natural pore texture and true skin tones. Never plastic, waxy or airbrushed.
- No readable text, signs, logos, crests, university names or flags anywhere. No
  watermark, border or caption. Not a real, recognisable university.
- Avoid: HDR look, oversaturation, over-sharpening, halos, CGI or 3D-render look, extra or
  fused fingers, warped faces, identical faces, floating objects, tilted horizon, heavy
  vignette.

DAYTIME (images 1, 3, 5, 7, 9), Lime Fusion: late-morning daylight in open shade with a
gentle green-gold bounce, fresh believable greens, clean warm whites (#FAFAF6), soft natural
contrast, no clipped highlights. The calm left side is pale and airy, close to #FAFAF6.

EVENING TWINS (images 2, 4, 6, 8, 10), Crimson x Midnight: the same scene at blue hour.
One warm key light from lamps or lit windows, cool midnight-slate shadows (#151D23) that
keep their detail, crimson the only saturated colour, fine low-light grain like ISO 800.
The calm left side is a soft dark slate close to #14181C.

THE SCENES
1. dest-uk-light: a historic UK university quadrangle of honey-coloured stone with
   Gothic windows and a clipped lawn, early autumn; two students walking and talking
   along the stone path on the right.
2. dest-uk-dark: image 1 at blue hour, lit leaded windows and an iron lamp.
3. dest-au-light: a sunny Australian campus with sandstone and glass buildings,
   eucalyptus and a blooming jacaranda; three students crossing a wide lawn on the right.
4. dest-au-dark: image 3 at blue hour, warm light from the buildings.
5. dest-nz-light: a New Zealand campus walkway with native ferns and timber-and-glass
   buildings, green hills and a harbour soft in the distance; two students talking on
   the right.
6. dest-nz-dark: image 5 at blue hour, lights along the walkway.
7. dest-ca-light: a Canadian campus in autumn, red-brick and glass buildings, red and
   gold maples, leaves on the path; two students walking with coffee on the right.
8. dest-ca-dark: image 7 at blue hour, warm lamps among the maples.
9. dest-europe-light: a European university town beside a calm canal, cobbled
   embankment, gabled brick and stone buildings, bicycles; two students walking on the
   right.
10. dest-europe-dark: image 9 at blue hour, lit windows reflected in the canal.
```

Check each at 100%: no letters or crests, faces natural, the left side calm. Send them named by slot. They are installed as supplied (`assets/bg/dest-<k>-light-2000w.jpg` or the size supplied) and listed in `destPhotos` in `app.js` with their measured head shares.

## 6c. New destinations (v1.17)

The owner plans to add and remove destinations from time to time, from the back end (`docs/backend-prompt.md`). A new destination needs the images below.

- **Europe keeps its hero scene as it is.** A European country, such as Germany or Ireland, is shown through the Europe scene, so it needs no hero images.
- **Every other new destination gets its own scene in the home page hero.**

| # | File | What it is | Non-European | European country | Shape and minimum size | Style |
|---|---|---|---|---|---|---|
| 1 | `scene-<key>` | Hero landscape, no people | Yes | No (uses Europe's) | 16:9, 2752 × 1536 | The destination's own light, like the current hero landscapes |
| 2 | `students-<key>` | Hero cut-out: two students | Yes | No | 3:2, 2592 × 1728, transparent | Soft daylight matching image 1 |
| 3 | `dest-<key>-light` | At a glance, day | Yes | Yes | 3:2, 4K | Lime Fusion |
| 4 | `dest-<key>-dark` | At a glance, evening twin | Yes | Yes | 3:2, 4K | Crimson × Midnight |
| 5-7 | `lf-<key>-1` to `-3` | Campus life | Yes | Yes | 16:9, 4K | Lime Fusion |
| 8 | `page-<key>` | Page header landscape, no people | No (uses image 1) | Optional (otherwise Europe's landscape) | 16:9, 2752 × 1536 | Like image 1 |

`<key>` is the destination's short lowercase name, used in file names and web addresses, for example `us`, `ie` or `de`.

**Hero cut-out framing.** These figures were measured on the current cut-outs. They make every hero pair the same size on screen, and the hero sets the people scale for the whole site:

- The two people fill about 90% of the width.
- The top of the taller head is 1 to 4% below the top edge.
- Each head (top of hair to chin) is 16.7% of the image width, which is 25% of its height.
- The bottom edge crosses mid-thigh.

**References to attach.** Attach these from the current site with the prompt, so the new set matches. They are also in `edventure-image-references.zip`, sent in v1.17.

| File | Shows |
|---|---|
| `scene-uk-2048w.webp`, `scene-au-2048w.webp` | Hero landscapes |
| `students-uk-1536w.webp` | Cut-out framing |
| `lf-uk-2-2000w.jpg` | Campus life |
| `why-light-2000w.jpg`, `why-dark-2000w.jpg` | The two photo styles |

The prompt itself already tells the tool to use them for look only, not for people or layout.

Fill in the destination card, then paste the whole block:

```text
Create the photographs for a new study destination on the edventure website, an honest
study-abroad guide for students and families in Sri Lanka. They must match the attached
reference images from the current website in light, colour grade, lens look, sharpness
and realism. Use the references only for that: do not copy their people, faces or layout.

DESTINATION CARD
- Destination: [for example: United States]
- File key: [short lowercase name, for example: us]
- European country: [yes or no]
- Hero view: [one famous view of its best-known student city, seen across water or open
  ground at eye level, for example: the Boston skyline across the Charles River]
- Hero light: [time of day and season, for example: golden late afternoon, early autumn]
- Campus look: [buildings, trees and season typical of its universities, for example:
  red-brick halls with white window frames, tall oaks, early autumn]
- Climate and clothing: [for example: light jackets, knitwear and scarves]

WHICH IMAGES
If "European country" is no, make images 1 to 7. If it is yes, skip images 1 and 2 (the
website shows European countries through its existing Europe scene) and make images 3 to
8. Make them one at a time, in order. Before each image, write its file name with the
file key in place of [key]. After each one, continue with the next until all are done.
Image 4 is the evening twin of image 3: the same place, the same people, the same
viewpoint and framing; only the time and the light change.

FOR EVERY IMAGE
- Photorealistic, landscape, the highest resolution available (4K if offered).
- Ultra-sharp: shot on a Sony Alpha 1 II full-frame camera with a G Master prime lens,
  from RAW, 16-bit, true-to-life colour, sRGB. Real micro-detail at a 100% and 200% crop:
  individual hair strands, eyelashes and catchlights, fabric weave and knit stitches,
  stone grain, brick and mortar lines, leaf veins, grass blades, true glass reflections.
- People: university students aged 18 to 30. The lead person is Sri Lankan, with a
  natural mix of international classmates. Never repeat a face across the images.
  Natural, relaxed expressions, nobody looking at the camera. Modest, everyday clothes
  for the climate: one lime or sage piece (#B8D856), at most one crimson piece (#E7474B),
  everything else cream, oat, denim, navy and charcoal (#252B31).
- Skin: clean, even and healthy, like a lightly retouched editorial portrait, with fine
  natural pore texture and true skin tones. Never plastic, waxy or airbrushed.
- No readable text, signs, logos, crests, university names or flags anywhere. Not a real,
  recognisable university. No watermark, border or caption.
- Avoid: HDR look, oversaturation, over-sharpening, halos, CGI or 3D-render look,
  illustration, extra or fused fingers, warped faces or glasses, identical faces,
  floating objects, warped architecture, tilted horizon, heavy vignette, lens flare.

1. scene-[key]: the hero landscape. 16:9, at least 2752 x 1536. The Hero view in the Hero
   light, with no person close enough to see a face. Layout (the website places a large
   white title over the upper centre and two students over the lower centre): a calm,
   simple sky across the upper centre; the landmark in the middle distance, right of
   centre; water or open ground across the lower half; a branch or foliage framing the
   top-left corner. Eye level from a riverside or harbourside, 24-70 mm zoom at about
   35 mm, f/8, on a tripod, sharp from front to back. Rich but natural colour, with
   detail kept in the sky and around the sun.

2. students-[key]: the hero cut-out. 3:2, at least 2592 x 1728. Two university students
   walk towards the camera side by side, turned slightly towards each other in the middle
   of a conversation; one is Sri Lankan, the other an international classmate. One holds
   books or a notebook against the chest, both wear backpacks, one gestures while
   talking. Framing, exactly: seen from mid-thigh up, with the bottom edge crossing the
   thighs; together they fill about 90% of the image width, centred; the top of the
   taller head is 2-4% below the top edge; each head (top of hair to chin) is about 25%
   of the image height. 50 mm at f/8, so both are sharp. Soft daylight from the same side
   and with the same warmth as image 1, so they sit naturally in that scene. Background:
   a plain, even, mid-grey (#8C949C) seamless backdrop with no floor, shadows or
   vignette, so the two can be cut out cleanly. Clean edges on every hair strand and
   clear gaps between arms and bodies. If you can output a transparent background, do.

3. dest-[key]-light: "At a glance", daytime (Lime Fusion). 3:2. A campus with the Campus
   look. Two or three students walk or talk in the right third. The left 45% is calm and
   low in detail (a soft path, lawn, wall or water), pale and airy, close to #FAFAF6; the
   top 15% and the bottom 20% are quiet too. Medium-wide, never a close-up: the tallest
   head is 15-17% of the image height, so people are seen from about the knees up. 35 mm
   at f/5.6, focus on the nearest face. Late-morning daylight in open shade with a gentle
   green-gold bounce, fresh greens, clean warm whites, no clipped highlights.

4. dest-[key]-dark: image 3 at blue hour (Crimson x Midnight). One warm key light from
   lamps or lit windows, cool midnight-slate shadows (#151D23) that keep their detail,
   crimson the only saturated colour, fine low-light grain like ISO 800. The calm left
   side is a soft dark slate close to #14181C.

5. lf-[key]-1: campus life (Lime Fusion), 16:9. The lead Sri Lankan student walks and
   talks with one or two classmates on campus, with the Campus look behind.

6. lf-[key]-2: campus life (Lime Fusion), 16:9. A small group studies together at an
   outdoor table or in a bright library corner, with paper notes and books, not only
   laptops. A different lead person.

7. lf-[key]-3: city life near campus (Lime Fusion), 16:9. Two students in a typical
   street, market, café terrace or tram stop of the city. A different lead person.

   For images 5 to 7: thigh-up, eye level, 35-50 mm at f/2.8-4, faces critically sharp
   and the background softly out of focus; the tallest head about 16-18% of the image
   height; a different accent garment in each. Late-morning or early-afternoon daylight,
   fresh greens, clean warm whites.

8. page-[key] (European countries only): the page header landscape. 16:9, at least
   2752 x 1536. The Hero view in the Hero light, framed and shot like image 1.
```

**Example cards.** These are examples only; fill in the destinations the owner chooses.

```text
- Destination: United States
- File key: us
- European country: no
- Hero view: the Boston skyline across the Charles River, with the Longfellow Bridge
- Hero light: golden late afternoon, early autumn
- Campus look: red-brick halls with white window frames, tall oaks and maples, early autumn
- Climate and clothing: light jackets, knitwear and scarves
```

```text
- Destination: Ireland
- File key: ie
- European country: yes
- Hero view: Dublin's Ha'penny Bridge over the River Liffey, seen from the quay
- Hero light: soft late afternoon after rain, early autumn
- Campus look: grey stone and red-brick buildings around cobbled squares, mature trees
- Climate and clothing: rain jackets, knitwear and scarves
```

**ChatGPT:** for the 26 researched destinations, use `docs/image-prompts-chatgpt.md`. It has a shorter brief made for ChatGPT, one prompt per photo, and the crop and upscale steps that ChatGPT's 1,536 px photos need.

**Cards for the researched destinations (v1.20).** Twenty-six destinations wait as drafts in the admin (`docs/PROJECT-CONTEXT.md` decision 26). Copy a card into the destination card above. The United States and Ireland cards are the examples above. Photos are optional: a page works without them, with route lines in its header.

- **Worldwide destinations** need images 1 to 7. Images 1 and 2 give a destination its own home hero scene. Every destination outside Europe has a hero scene (13 today); the hero takes up to 16.
- **European countries** need images 3 to 8, where image 8 is optional.

```text
- Destination: Malaysia
- File key: my
- European country: no
- Hero view: the Kuala Lumpur skyline with the twin towers, seen across the lake in the park below them
- Hero light: soft golden late afternoon after a tropical shower
- Campus look: modern white and glass buildings with covered walkways, palms and rain trees, lush tropical greens
- Climate and clothing: light, breathable cotton; long sleeves and a headscarf for some
```

```text
- Destination: Singapore
- File key: sg
- European country: no
- Hero view: the Marina Bay skyline seen across the water from the waterfront promenade
- Hero light: golden late afternoon under a clear tropical sky
- Campus look: modern open buildings with planted terraces, covered walkways and tropical trees
- Climate and clothing: light cotton and linen, sneakers
```

```text
- Destination: United Arab Emirates
- File key: ae
- European country: no
- Hero view: the Dubai skyline seen across the Dubai Water Canal
- Hero light: warm late afternoon, clear sky with a soft desert haze
- Campus look: sand-coloured modern buildings with shaded courtyards, palms and geometric screens
- Climate and clothing: light, modest clothes: long sleeves and loose trousers, an abaya or a headscarf for some
```

```text
- Destination: Japan
- File key: jp
- European country: no
- Hero view: the Sumida River in Tokyo with the Skytree in the distance and cherry trees along the bank
- Hero light: soft spring late afternoon, early April
- Campus look: low modern brick and concrete buildings, ginkgo and cherry trees, tidy stone paths
- Climate and clothing: light spring jackets and cardigans
```

```text
- Destination: South Korea
- File key: kr
- European country: no
- Hero view: the Seoul skyline with the tower on Namsan, seen across the Han River
- Hero light: clear golden late afternoon, early autumn
- Campus look: granite and red-brick buildings on a hillside, ginkgo trees turning gold
- Climate and clothing: light jackets and knitwear
```

```text
- Destination: China
- File key: cn
- European country: no
- Hero view: the Pudong skyline in Shanghai, seen across the Huangpu River from the Bund
- Hero light: clear late afternoon, early autumn
- Campus look: wide avenues lined with plane trees, red-brick and stone buildings with traditional tiled roofs, lakeside paths
- Climate and clothing: light jackets and knitwear
```

```text
- Destination: India
- File key: in
- European country: no
- Hero view: the curve of Marine Drive in Mumbai, seen across the bay
- Hero light: warm golden late afternoon in the dry season
- Campus look: red-brick and sandstone buildings with arched verandas, wide lawns, banyan and flame trees
- Climate and clothing: light cotton shirts, kurtas and long skirts
```

```text
- Destination: Germany
- File key: de
- European country: yes
- Hero view: the old bridge and old town of Heidelberg across the Neckar, the castle on the hillside
- Hero light: golden late afternoon, early October
- Campus look: sandstone and modern glass buildings, linden trees, bicycles
- Climate and clothing: light jackets and knitwear
```

```text
- Destination: Netherlands
- File key: nl
- European country: yes
- Hero view: gabled canal houses in Amsterdam along a canal, seen from a bridge
- Hero light: soft late afternoon, early autumn
- Campus look: modern brick and glass buildings beside canals, rows of bicycles, plane trees
- Climate and clothing: rain jackets and knitwear
```

```text
- Destination: France
- File key: fr
- European country: yes
- Hero view: the Seine and its stone bridges in Paris, seen from the quay near the Île de la Cité
- Hero light: golden late afternoon, early autumn
- Campus look: honey-coloured stone buildings with tall windows, courtyards with plane trees
- Climate and clothing: light coats and knitwear
```

```text
- Destination: Italy
- File key: it
- European country: yes
- Hero view: the Ponte Vecchio across the Arno in Florence
- Hero light: warm golden late afternoon, late September
- Campus look: terracotta and ochre buildings with arcades, stone courtyards, cypress trees
- Climate and clothing: light jackets and linen shirts
```

```text
- Destination: Sweden
- File key: se
- European country: yes
- Hero view: the old town waterfront of Stockholm, seen across the water
- Hero light: soft golden late afternoon, late August
- Campus look: red-brick and pale timber buildings, birch trees, wide lawns
- Climate and clothing: light jackets and knitwear
```

```text
- Destination: Finland
- File key: fi
- European country: yes
- Hero view: Helsinki's South Harbour with the white cathedral above the city
- Hero light: clear late afternoon, early September
- Campus look: modern light-brick and timber buildings among pines and birches
- Climate and clothing: light jackets and knitwear
```

```text
- Destination: Denmark
- File key: dk
- European country: yes
- Hero view: the coloured townhouses of Nyhavn in Copenhagen along the canal
- Hero light: golden late afternoon, early September
- Campus look: red-brick buildings, bicycles, lime trees
- Climate and clothing: rain jackets and knitwear
```

```text
- Destination: Norway
- File key: no
- European country: yes
- Hero view: the wooden wharf houses of Bergen across the harbour, mountains behind
- Hero light: soft late afternoon, late August
- Campus look: modern glass and timber buildings, birch trees, mountain views
- Climate and clothing: rain jackets, fleeces and knitwear
```

```text
- Destination: Hungary
- File key: hu
- European country: yes
- Hero view: the Danube in Budapest with the Chain Bridge and the castle hill
- Hero light: golden late afternoon, September
- Campus look: neoclassical stone buildings, leafy courtyards, chestnut trees
- Climate and clothing: light jackets
```

```text
- Destination: Poland
- File key: pl
- European country: yes
- Hero view: Wawel Castle in Kraków, seen across the Vistula
- Hero light: golden late afternoon, early October
- Campus look: red-brick Gothic and modern buildings beside a leafy park, chestnut trees
- Climate and clothing: light coats and knitwear
```

```text
- Destination: Spain
- File key: es
- European country: yes
- Hero view: the old town and cathedral of Salamanca across the Tormes, with the Roman bridge
- Hero light: warm golden late afternoon, early October
- Campus look: golden sandstone buildings, cloisters, orange trees
- Climate and clothing: light jackets and linen
```

```text
- Destination: Latvia
- File key: lv
- European country: yes
- Hero view: the spires of Riga's old town across the Daugava
- Hero light: golden late afternoon, September
- Campus look: art nouveau and modern buildings, linden trees, parks
- Climate and clothing: light jackets and knitwear
```

```text
- Destination: Lithuania
- File key: lt
- European country: yes
- Hero view: Vilnius old town and its church towers, seen across the Neris
- Hero light: golden late afternoon, September
- Campus look: baroque courtyards with arcades and modern glass buildings, maple trees
- Climate and clothing: light jackets and knitwear
```

```text
- Destination: Cyprus
- File key: cy
- European country: yes
- Hero view: the Limassol seafront and marina, seen across the water
- Hero light: warm late afternoon, October
- Campus look: white and sand-coloured modern buildings, shaded courtyards, olive trees and palms
- Climate and clothing: light cotton and linen
```

```text
- Destination: Malta
- File key: mt
- European country: yes
- Hero view: Valletta's skyline and bastions, seen across the harbour
- Hero light: warm golden late afternoon, October
- Campus look: honey-coloured limestone buildings, shaded courtyards, palms
- Climate and clothing: light cotton and linen
```

```text
- Destination: Switzerland
- File key: ch
- European country: yes
- Hero view: the Limmat in Zurich with the old town's church towers
- Hero light: clear golden late afternoon, September
- Campus look: stone and modern glass buildings on a hillside, lake views, linden trees
- Climate and clothing: light jackets and knitwear
```

```text
- Destination: Austria
- File key: at
- European country: yes
- Hero view: the domed church on Karlsplatz in Vienna, seen across its reflecting pool
- Hero light: golden late afternoon, October
- Campus look: grand stone buildings with arcaded courtyards, chestnut trees
- Climate and clothing: light coats and knitwear
```

**Getting the sharpest result**

- **Tool.** Use Gemini with the Pro image model at 4K output.
- **ChatGPT.** It returns about 1,536 px, so run every result through a 2× upscaler before sending. Section and gallery photos need at least 2,000 px, and the hero landscape at least 2,048 px.
- **The cut-out (image 2).** If the tool did not give a transparent background, remove it afterwards. Use ChatGPT ("Remove the background and give me a transparent PNG. Keep every hair strand and change nothing else"), remove.bg or Photoshop. Send both the original and the cut-out.
- **Check at 100%.** Look at faces, hands, glasses, any lettering and architecture. Remake any image that fails, with: *"Same photographer, same camera, same grade as the approved image above, new attempt:"* and the image's paragraph.
- **Sending.** Send the images as attachments named by slot (`scene-us.png`, `students-us.png`, `dest-us-light.png` and so on), not pasted into the chat.
- **What happens next.** Each image is checked for size, framing, people scale and text contrast before it goes in. Until the back end exists, Claude Code installs them. After that, they are uploaded in the destination's Photos tab, which runs the same checks.

---

## 7. Scenes: destination gallery

Lime Fusion, **16:9**, lens 35-50 mm at f/2-2.8, thigh-up groups with each head **about 16-18% of the frame height**. These photos appear on the destination pages, in the destinations menu and in the photo viewer.

The website's image descriptions (`photoAlt` in `app.js`) describe exactly these scenes. If you change a scene, update its description too.

Use the Lime Fusion prompt with this scene line, filling in the scene from the table:

```text
SCENE: [scene from the table]. The lead subject is a Sri Lankan student; the others are a
natural international mix. A candid moment: people interact with each other, not the
camera. Framing: thigh-up, 35-50mm f/2-2.8, eye level; the main subject sits on a third
line, each head about 17% of the frame height, faces at about 30-40% from the top. Real
campus life softly out of focus behind them.
```

| File | Scene |
|---|---|
| `lf-uk-1` | A student in a crimson scarf holding a book outside a historic stone university building, autumn morning, looking up and smiling. |
| `lf-uk-2` | Students in scarves chatting as they walk across a stone quadrangle, Gothic windows behind, a red-leafed creeper on the wall. |
| `lf-uk-3` | A student holding a tablet smiles while walking with friends past Gothic buildings on a bright, cool day. |
| `lf-au-1` | Three students with backpacks and folders talking on a sunny campus lawn, modern buildings and gum trees behind. |
| `lf-au-2` | Three students chatting on a campus path beside a glass-fronted building, students on the grass behind. |
| `lf-au-3` | Two students laughing as they walk across a green campus lawn in morning sun. |
| `lf-nz-1` | Four students working on a laptop at an outdoor table with snow-capped mountains behind. |
| `lf-nz-2` | Students discussing a group project around a laptop outside a modern timber-and-glass building. |
| `lf-nz-3` | Students sharing notes at an outdoor table while one points to a laptop screen (screen not readable), lake and hills behind. |
| `lf-ca-1` | Two students talking on an autumn campus path lined with red maple trees. |
| `lf-ca-2` | Students walking together between modern campus buildings and autumn maples. |
| `lf-ca-3` | A student holding a coffee cup smiles up at red autumn leaves on campus. |

Framing tip from v1.7: the gallery photos supplied in v1.7 were close-ups (tallest head 24% to 50% of the frame), so the site has to draw them small in the destination header and photo viewer. Keep heads near 17%. Variety tip from the v1.4 review: several gallery photos led with a similar woman in a lime jumper, and all three New Zealand photos were laptop scenes. Vary the lead person, the accent garment and the activity across each destination's three photos.

---

## 7b. Student story photos (real students only)

Student stories (`#stories`) shows each student's own photo beside their words. **Only real photos of real students, used with their permission.** Do not generate faces for this section, and do not use a generated person as a sample: visitors would read it as one of your students. The section's sample stories use initials and an outline until real photos arrive.

**Ask each student for a photo** (send them this):

```text
Could you send us a photo of yourself for your edventure story?
- Head and shoulders, facing the camera or slightly turned, a natural smile.
- Daylight from a window or outdoors in shade, no flash, no harsh sun on your face.
- A plain, uncluttered background (we will remove it).
- Portrait orientation, the phone at eye level, at least 1500 px tall,
  the original file (not a screenshot or a WhatsApp-compressed copy).
- No sunglasses, hats or filters. A university hoodie or scarf is welcome.
By sending it you agree that edventure may show it next to your story on its website.
```

**Remove the background** (Gemini or ChatGPT; attach the student's photo):

```text
Remove the background from the attached photo and return a PNG with a fully
transparent background. Keep the person exactly as they are: the same face, skin,
hair, expression, clothes and proportions. Do not retouch, smooth, reshape, relight
or regenerate anything. Keep clean, natural edges around the hair, including fine
strands, with no halo or leftover background colour. Crop to head and shoulders,
portrait 4:5, with the shoulders reaching the bottom edge and a little space above
the head. Highest resolution available.
```

Check the edge of the hair at 100%, then save it as `assets/stories/<first-name>-<last-name>.webp` (transparent WebP, about 800 × 1000 px) and add `photo:` to that student's story in `app.js`.

## 8. Quality workflow

Send these as follow-up messages in the same chat (ChatGPT) or as edits on the image (Gemini). Change one thing per message, and keep the approved version before each step.

1. **Generate and choose.** Make four to eight versions with the full prompt. Choose by realism first (hands, eyes, light), then composition, then mood.

2. **Detail pass.** Re-renders the image with more fine detail without changing it.
   ```text
   Keep the composition, the people, their faces, poses, clothing, colours and light
   exactly the same. Re-render at the highest level of photographic detail: individual
   hair strands and flyaways, skin pores and fine vellus hair, defined eyelashes and iris
   texture, fabric weave and knit stitches, seams and stitching, paper fibres, stone grain
   and leaf veins. Natural and crisp, not sharpened: no halos, no smoothing, nothing new.
   ```

3. **Faces and eyes.**
   ```text
   Keep each person's identity, expression and pose. Make both eyes of every person look
   in the same direction, with round pupils, natural catchlights from the scene's light
   and real eyelash detail. Keep natural skin texture. Change nothing else.
   ```

4. **Hands and small objects.** Use the fixes in [§9](#9-fixes) for anything that is wrong.

5. **4K pass (Gemini Pro, 4K selected).** Use this when the file is under 2400 px wide, or when it came from ChatGPT.
   ```text
   Output this exact image at 4K resolution. Preserve every person's identity and every
   detail of the composition, colour and light. Add no new objects and change nothing;
   only increase true resolution and fine detail.
   ```

6. **Match the set.** Attach the approved image from the same set.
   ```text
   Match the colour grade, contrast, light direction and lens look of the attached
   approved image. Do not change the people, faces or layout of this image.
   ```

7. **Final check** at 100% and 200% against [§10](#10-review-checklist). If anything fails, go back one step instead of starting again.

---

## 9. Fixes

- **Skin too smooth:** "Keep everything the same. Restore natural skin texture with visible pores and fine facial hair; remove any retouched look."
- **Too saturated or too sharp:** "Keep the composition. Lower saturation by about 15%, soften the contrast slightly and remove over-sharpening halos."
- **Hands:** "Fix the left hand of the woman so it has five natural fingers holding the notebook, with natural nails and knuckles. Change nothing else."
- **Text or logos:** "Remove all lettering from the signs, cups, laptop and clothing. Keep the surfaces and their texture."
- **People too large for the people scale:** "Pull the camera back so the full scene shows from the knees up and each head is about 16% of the frame height. Extend the background naturally. Keep the people exactly as they are."
- **More room for the fade:** "Extend the scene on the left by 30% with more of the same soft, out-of-focus background. Keep the people exactly as they are."
- **Subject in the wrong place:** "Recompose so the two students stand in the right third of the frame; extend the background on the left."
- **Colour accent:** "Change the scarf to crimson (#E7474B). Keep its fabric texture and folds."
- **Crushed shadows (Crimson × Midnight):** "Lift the deepest shadows gently so the dark coats and hair keep texture. Keep the evening mood and the warm key light."
- **White clothing lost (Lime Fusion):** "Recover detail in the white and cream clothing: knit stitches and folds visible, no clipped highlights."

---

## 9b. Enhancing an approved image (no changes)

Use this to make an existing photo crisper without changing it, for example the light-mode section backgrounds (v1.13). Attach the image, paste the prompt and replace `RATIO` (3:2 for Why edventure and the three Starting point photos, 16:9 for Student stories and Book a consultation, 4:3 for For parents).

```text
Enhance the attached photograph to the highest possible quality WITHOUT changing it.

This is a restoration and detail-enhancement task, not a new image. Keep everything
exactly as it is:
- the same composition, framing, crop, camera angle and aspect ratio (RATIO)
- the same people: identical faces, expressions, skin tone, hair, body shape, pose,
  hands and clothing
- the same objects, buildings, plants and their positions; nothing added, removed or moved
- the same light direction, colours, white balance and mood (bright natural daylight)
- the same depth of field: what is softly out of focus stays softly out of focus

Improve only the image quality:
- Output at the highest resolution available, at exactly the same aspect ratio.
- Crisp, true detail at a 100% view: natural skin with fine pores and subtle tone
  variation (no smoothing), individual hair strands and flyaways, defined eyelashes and
  clear catchlights; visible fabric weave, knit stitches, seams and creases; paper grain,
  wood grain, stone and brick texture, leaf veins and grass blades wherever in focus.
- Remove compression artefacts, blur, smeared noise and colour banding; keep smooth,
  clean gradients in the sky, walls and out-of-focus areas.
- Natural photographic sharpness, like a high-end full-frame camera with a prime lens:
  no over-sharpening, no halos, no crunchy edges.

Do NOT: change or "improve" any face, make anyone look different, younger or more
attractive, add makeup, change expressions or eye shapes, add or remove any person or
object, add text, logos or watermarks, add a border, change the background, or add an
HDR, plastic, waxy, airbrushed, painterly or CGI look.

Return one photograph only.
```

- The ChatGPT app returns about 1.5 megapixels (about 1536 × 1024), close to the current files, so it mainly cleans and sharpens detail. For a real increase in resolution, use the same prompt in Gemini with 4K output, or a dedicated upscaler.
- Compare the result with the original side by side at 100%: every face must be the same person, hands and clothes unchanged, nothing added or moved. If anything changed, generate again.
- Keep the file name, so the result goes back into the right slot. The framing must stay the same, or the people-scale measurements change.

**Batch version (v1.14, owner request).** Attach five to seven images at once (one folder of the download at a time) and send:

```text
I'm attaching several photographs from my website. Enhance EACH one separately to the
highest possible quality WITHOUT changing what is in it. Work through them one at a time,
in the order attached. Before each result, write the original file name. After each one,
continue with the next until all are done.

For every image, keep exactly:
- the same composition, framing, crop, camera angle and aspect ratio as that image
- the same people: identical faces, features, expressions, skin tone, hair, body shape,
  pose, hands and clothing
- every object, building, plant and background element in place; nothing added,
  removed or moved
- the same light, time of day, colours, white balance and mood (daylight stays daylight;
  evening and blue hour stay evening)
- the same depth of field: soft, out-of-focus areas stay soft

Improve only the quality:
- The highest resolution available, at the same aspect ratio as the original.
- Tack-sharp, crisp detail wherever the original is in focus, like a high-end full-frame
  camera with a premium prime lens at its sharpest aperture: crisp eyes, eyelashes and
  catchlights; individual hair strands; clear fabric weave, knit stitches and seams; sharp
  edges on stone, brick, wood, paper, glass, leaves and grass.
- Skin: clean, even and healthy, like a professional editorial model portrait after
  subtle high-end retouching. Remove blemishes, spots, redness, shine and uneven patches,
  but keep fine natural pore texture and each person's natural skin tone. Never blurred,
  plastic, waxy or airbrushed.
- Remove compression artefacts, noise, smearing, haze and colour banding; keep smooth,
  clean gradients in skies, walls and out-of-focus areas.
- Natural photographic sharpness: no over-sharpening, halos, crunchy edges or HDR look.

Do NOT: change anyone's face, identity, age, body shape or features; make anyone look
different, slimmer, younger or more glamorous; add makeup; change expressions, eyes or
teeth; add or remove any person or object; add text, logos, watermarks or borders; change
the background; or add a painterly, illustrated or CGI look.
```

If only one image comes back, reply "next". Owner decision (v1.14): skin should look clean and even, like a lightly retouched editorial model portrait, while keeping fine pore texture; this replaces the "unretouched skin" line in §5 for enhancement passes.

**Why section photos look softer than the hero portraits.** The hero cut-outs are drawn smaller than their pixel size; section photos are cropped and enlarged to fill their sections (up to about 1,700 px wide, 3,400 device pixels on a 2× screen) from 1,448 to 1,672 px files. For hero-level crispness they need to be about 3,000 px wide or more: use Gemini with 4K output (same prompt) or an upscaler, and the site will add the larger files for 2× screens.

## 10. Review checklist

Check every image at **100% and 200%** before you use it.

**Micro-detail**

- [ ] Hair shows individual strands and natural edges, with no smudged or painted areas.
- [ ] Skin shows pores and natural variation, with no wax, plastic or blotchy patches.
- [ ] Eyes match in direction and size, pupils are round, and catchlights match the light source.
- [ ] Teeth, ears, earrings and glasses frames are complete and consistent on both sides.
- [ ] Fabric weave, knit stitches and seams continue cleanly, with no melted patterns.
- [ ] Background architecture has straight, continuous lines; railings and windows repeat correctly.
- [ ] Distant people have normal limbs and faces, and nobody is duplicated.

**Realism**

- [ ] Hands: five fingers each, natural nails, a believable grip on objects.
- [ ] Shadows fall one way, and people and objects touch the ground or seats.
- [ ] Reflections in glass and water match what is in front of them.

**Brand**

- [ ] The style matches its slot: Lime Fusion (fresh, open shade) or Crimson × Midnight (one warm key, cool shadows).
- [ ] One crimson accent at most; lime or sage present in Lime Fusion images.
- [ ] Lime Fusion: no fluorescent greens, no fixed smiles, no flat light, white clothing keeps its detail.
- [ ] Crimson × Midnight: no crushed blacks, no colour cast on skin, no artificial rim light.
- [ ] The lead subject reflects the Sri Lankan audience; the cast varies across the set.
- [ ] The calm zone is soft, low in detail and close to the section tone ([§6](#6-scenes-section-backgrounds)).

**People scale**

- [ ] Each head is within the slot's head size ([§3](#3-people-scale)).
- [ ] Faces sit between 25% and 60% of the frame height in background slots.

**Content**

- [ ] No readable text, logos, crests, flags with text or brand names.
- [ ] Nothing suggests a specific university, partnership, scholarship, visa outcome or result.
- [ ] Gallery images still match their descriptions in `app.js`.

**File**

- [ ] At least 2400 px wide for backgrounds and 1920 px wide for gallery photos, at the slot's ratio.

---

## 11. Export and replace

1. **Keep the master.** Save the final image as PNG in sRGB at its full size (4K if you have it), with its prompt, the tool and model name, the date, the settings and each edit step. The brand guide (page 21) asks for this record.
2. **Make the site copy.** Resize the master down (never up) to **2400 px wide** for backgrounds and **1920 px wide** for gallery photos. Save it as PNG, named by slot, in a pack folder:
   ```
   <pack>/backgrounds/<slot>.png        e.g. why-light.png, path-school-dark.png, book.png
   <pack>/gallery/lf-<x>-<n>.png        e.g. lf-uk-1.png
   ```
3. **Import.** Give the pack to Claude Code with: *"Import this image pack with tools/import-images.py, update the srcset widths in index.html and the gallery size in app.js to the new widths, measure the head share of each new photo and set --head in styles.css, then check the people scale, light and dark themes and phones."*

`python3 -I tools/import-images.py <pack>` writes these WebP files into `assets/`, where `<w>` is the image's own width:

| Set | Files written |
|---|---|
| Section backgrounds | `bg/<slot>.webp` (quality 80) and `bg/<slot>-960w.webp` for phones |
| Gallery | `lf-<x>-<n>-<w>w.webp` for large views and `lf-<x>-<n>.webp` (828 w) for cards |

Notes:

- **Hero images are fixed** at the v1.3 landscapes and v1.7 cut-outs. The script skips a pack's `hero/` and `students/` folders and never writes `scene-*` or `students-*` files. A new destination's first hero images ([§6c](#6c-new-destinations-v117)) are added by hand until the back end exists.
- **No enlarging.** The import tool never enlarges, so a smaller image is served at its own size.
- **New widths.** If a width differs from the current one (1536 px for most backgrounds, 1672 px for the gallery), the srcset widths in `index.html` and the gallery file name in `app.js` must be updated.
- **Same ratio.** Keep the slot's aspect ratio. The page crops with `object-fit: cover`, so a different ratio still works but may cut off a face.
- **People scale.** After replacing a photo with people, measure the head height (top of hair to chin) as a share of the photo's height and update that section's `--head` in `styles.css`.
- **Final look.** Open the site in light and dark themes and on a phone, and check that each fade is invisible.

---

## 12. Using the images responsibly

- These are illustrative photographs of people who are not edventure students or clients. Do not attach names, quotes, results or stories to them. The stories section stays empty until real, consented stories are supplied.
- Do not show real university names, crests or logos, so no image implies a partnership that has not been verified.
- Landmarks are fine. Keep visa, admissions and cost claims out of images entirely; those belong in the text, linked to official sources.
- Follow the terms of the tool you use, and keep its output records with your project files.

---

## 13. Appendix: hero briefs (record only)

> **Owner-controlled.** Hero images change only when the owner asks. The landscapes are the v1.3 set; the student cut-outs were replaced in v1.7 with a new set following the same brief. This record shows how they were briefed.

**Landscapes** (16:9, 2752 × 1536 masters, no people): a framing branch or foliage in the top-left corner, the landmark in the middle distance right of centre, water or open ground in the lower half, calm sky in the upper centre. Shot from a riverside or harbourside viewpoint at eye level, 24-70 mm at about 35 mm, f/8, tripod.

- **UK:** Westminster across the River Thames at sunset, the Houses of Parliament and the clock tower, Westminster Bridge, an old plane tree framing the top left.
- **Australia:** Sydney Harbour on a clear late morning, the Opera House and the Harbour Bridge, sandstone rocks and ferns, a eucalyptus branch.
- **New Zealand:** the Auckland skyline and the Sky Tower across the Waitematā Harbour on a bright afternoon, a green volcanic cone, flax and native shrubs, a pōhutukawa branch.
- **Canada:** the Toronto skyline and the CN Tower across Lake Ontario on a golden autumn afternoon, flat lakeside rocks, a red maple branch.
- **Europe:** a historic European university district beside a canal in soft late-afternoon light, gabled buildings, a college tower, a low stone bridge, a street lamp and bench. **Europe, night:** the same view at blue hour.

**Student cut-outs** (3:2, 2592 × 1728, transparent): two students per destination walking towards the camera mid-conversation, thigh-up, heads at about 15% from the top, light matched to the landscape. These portraits set the people scale for the whole website ([§3](#3-people-scale)).
