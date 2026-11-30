# Data and wording for the ChatGPT photo prompts (edventure v1.20). Used by build.py to write
# docs/image-prompts-chatgpt.md and the prompt page.
CARDS = [
 # key, name with article, European?, view, light, campus look, clothes, city for the city-life photo
 ('us', 'the United States', False, "the Boston skyline across the Charles River, with the Longfellow Bridge", "golden late afternoon, early autumn", "red-brick halls with white window frames, tall oaks and maples", "light jackets, knitwear and scarves", "Boston"),
 ('my', 'Malaysia', False, "the Kuala Lumpur skyline with the twin towers, seen across the lake in the park below them", "soft golden late afternoon after a tropical shower", "modern white and glass buildings with covered walkways, palms and rain trees, lush tropical greens", "light, breathable cotton; long sleeves and a headscarf for some", "Kuala Lumpur"),
 ('sg', 'Singapore', False, "the Marina Bay skyline seen across the water from the waterfront promenade", "golden late afternoon under a clear tropical sky", "modern open buildings with planted terraces, covered walkways and tropical trees", "light cotton and linen, sneakers", "Singapore"),
 ('ae', 'the United Arab Emirates', False, "the Dubai skyline seen across the Dubai Water Canal", "warm late afternoon, clear sky with a soft desert haze", "sand-coloured modern buildings with shaded courtyards, palms and geometric screens", "light, modest clothes: long sleeves and loose trousers, an abaya or a headscarf for some", "Dubai"),
 ('jp', 'Japan', False, "the Sumida River in Tokyo with the Skytree in the distance and cherry trees along the bank", "soft spring late afternoon, early April", "low modern brick and concrete buildings, ginkgo and cherry trees, tidy stone paths", "light spring jackets and cardigans", "Tokyo"),
 ('kr', 'South Korea', False, "the Seoul skyline with the tower on Namsan, seen across the Han River", "clear golden late afternoon, early autumn", "granite and red-brick buildings on a hillside, ginkgo trees turning gold", "light jackets and knitwear", "Seoul"),
 ('cn', 'China', False, "the Pudong skyline in Shanghai, seen across the Huangpu River from the Bund", "clear late afternoon, early autumn", "wide avenues lined with plane trees, red-brick and stone buildings with traditional tiled roofs, lakeside paths", "light jackets and knitwear", "Shanghai"),
 ('in', 'India', False, "the curve of Marine Drive in Mumbai, seen across the bay", "warm golden late afternoon in the dry season", "red-brick and sandstone buildings with arched verandas, wide lawns, banyan and flame trees", "light cotton shirts, kurtas and long skirts", "Bengaluru"),
 ('ie', 'Ireland', True, "Dublin's Ha'penny Bridge over the River Liffey, seen from the quay", "soft late afternoon after rain, early autumn", "grey stone and red-brick buildings around cobbled squares, mature trees", "rain jackets, knitwear and scarves", "Dublin"),
 ('de', 'Germany', True, "the old bridge and old town of Heidelberg across the Neckar, the castle on the hillside", "golden late afternoon, early October", "sandstone and modern glass buildings, linden trees, bicycles", "light jackets and knitwear", "Berlin"),
 ('nl', 'the Netherlands', True, "gabled canal houses in Amsterdam along a canal, seen from a bridge", "soft late afternoon, early autumn", "modern brick and glass buildings beside canals, rows of bicycles, plane trees", "rain jackets and knitwear", "Amsterdam"),
 ('fr', 'France', True, "the Seine and its stone bridges in Paris, seen from the quay near the Île de la Cité", "golden late afternoon, early autumn", "honey-coloured stone buildings with tall windows, courtyards with plane trees", "light coats and knitwear", "Paris"),
 ('it', 'Italy', True, "the Ponte Vecchio across the Arno in Florence", "warm golden late afternoon, late September", "terracotta and ochre buildings with arcades, stone courtyards, cypress trees", "light jackets and linen shirts", "Milan"),
 ('se', 'Sweden', True, "the old town waterfront of Stockholm, seen across the water", "soft golden late afternoon, late August", "red-brick and pale timber buildings, birch trees, wide lawns", "light jackets and knitwear", "Stockholm"),
 ('fi', 'Finland', True, "Helsinki's South Harbour with the white cathedral above the city", "clear late afternoon, early September", "modern light-brick and timber buildings among pines and birches", "light jackets and knitwear", "Helsinki"),
 ('dk', 'Denmark', True, "the coloured townhouses of Nyhavn in Copenhagen along the canal", "golden late afternoon, early September", "red-brick buildings, bicycles, lime trees", "rain jackets and knitwear", "Copenhagen"),
 ('no', 'Norway', True, "the wooden wharf houses of Bergen across the harbour, mountains behind", "soft late afternoon, late August", "modern glass and timber buildings, birch trees, mountain views", "rain jackets, fleeces and knitwear", "Oslo"),
 ('hu', 'Hungary', True, "the Danube in Budapest with the Chain Bridge and the castle hill", "golden late afternoon, September", "neoclassical stone buildings, leafy courtyards, chestnut trees", "light jackets", "Budapest"),
 ('pl', 'Poland', True, "Wawel Castle in Kraków, seen across the Vistula", "golden late afternoon, early October", "red-brick Gothic and modern buildings beside a leafy park, chestnut trees", "light coats and knitwear", "Kraków"),
 ('es', 'Spain', True, "the old town and cathedral of Salamanca across the Tormes, with the Roman bridge", "warm golden late afternoon, early October", "golden sandstone buildings, cloisters, orange trees", "light jackets and linen", "Madrid"),
 ('lv', 'Latvia', True, "the spires of Riga's old town across the Daugava", "golden late afternoon, September", "art nouveau and modern buildings, linden trees, parks", "light jackets and knitwear", "Riga"),
 ('lt', 'Lithuania', True, "Vilnius old town and its church towers, seen across the Neris", "golden late afternoon, September", "baroque courtyards with arcades and modern glass buildings, maple trees", "light jackets and knitwear", "Vilnius"),
 ('cy', 'Cyprus', True, "the Limassol seafront and marina, seen across the water", "warm late afternoon, October", "white and sand-coloured modern buildings, shaded courtyards, olive trees and palms", "light cotton and linen", "Limassol"),
 ('mt', 'Malta', True, "Valletta's skyline and bastions, seen across the harbour", "warm golden late afternoon, October", "honey-coloured limestone buildings, shaded courtyards, palms", "light cotton and linen", "Valletta"),
 ('ch', 'Switzerland', True, "the Limmat in Zurich with the old town's church towers", "clear golden late afternoon, September", "stone and modern glass buildings on a hillside, lake views, linden trees", "light jackets and knitwear", "Zurich"),
 ('at', 'Austria', True, "the domed church on Karlsplatz in Vienna, seen across its reflecting pool", "golden late afternoon, October", "grand stone buildings with arcaded courtyards, chestnut trees", "light coats and knitwear", "Vienna"),
]

BRIEF = """I'm making photographs for edventure, an honest study-abroad guide for students and families in Sri Lanka. In this chat you'll make a set of photos for one destination, one at a time, when I ask. Don't make an image yet: read this brief and reply "Ready".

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
- Size: landscape, the largest size you can make, at the highest quality."""

CAMPUS_COMMON = """- Seen from the thighs up, at eye level, about 50 mm at f/2.8: faces critically sharp, the background softly out of focus.
- The tallest head is about one sixth of the image height.
- Late-morning or early-afternoon daylight, fresh greens, clean warm whites.
- A different lime or crimson accent piece from the other photos.
- Wide landscape. Keep every head and hand inside the middle 84% of the height, so the photo can be cropped to 16:9."""

LANDSCAPE_BODY = """{View}, in {light}. No person close enough to see a face.
Layout, like the reference landscapes (the website puts a large white title over the upper centre):
- a calm, simple sky across the upper centre;
- the landmark in the middle distance, right of centre;
- water or open ground across the lower half;
- a branch with leaves framing the top-left corner, and rocks, grass or foliage in the bottom-left corner.
Eye level from a riverbank or harbourside, about 35 mm at f/8, sharp from front to back. Rich but natural colour, with detail kept in the sky and around the sun.
Wide landscape. Keep the landmark, the horizon and the branch inside the middle 84% of the height, so the photo can be cropped to 16:9."""

# Each slot: id, title, file pattern, what it does on the site, shape, crop, minimum width, where to upload, prompt.
# Prompt placeholders: {n} this photo's number, {total}, {c1} first campus photo's number, {day} the daytime At a
# glance photo's number, {land} the landscape's number, plus the card's fields.
SLOTS = {
 'c1': ('Campus life 1', 'lf-{key}-1', 'Campus life, and the destination’s picture in the menu and At a glance until those photos arrive', '16:9', True, '2,000 px (at least 1,672)', 'Photos tab › Campus photo 1',
        """Photo {n} of {total}: lf-{key}-1, campus life. Follow the brief.
The lead Sri Lankan student walks and talks with one or two classmates on campus, with {campus} behind them.
""" + CAMPUS_COMMON),
 'c2': ('Campus life 2', 'lf-{key}-2', 'Campus life', '16:9', True, '2,000 px (at least 1,672)', 'Photos tab › Campus photo 2',
        """Photo {n} of {total}: lf-{key}-2, campus life. Follow the brief.
A small group studies together at an outdoor table or in a bright library corner, with paper notes and books, not only laptops. A different lead person from photo {c1}.
""" + CAMPUS_COMMON),
 'c3': ('City life', 'lf-{key}-3', 'Campus life', '16:9', True, '2,000 px (at least 1,672)', 'Photos tab › Campus photo 3',
        """Photo {n} of {total}: lf-{key}-3, city life near campus. Follow the brief.
Two students in a typical street, market, café terrace or tram stop in {city}. A different lead person from the earlier photos.
""" + CAMPUS_COMMON),
 'land': ('Landscape', 'scene-{key}', 'The top of its page, and its home hero scene (with the cut-out)', '16:9', True, '2,048 px', 'Hero scene tab › Landscape',
        """Photo {n} of {total}: scene-{key}, the landscape for the top of its page and its home hero scene. Follow the brief.
""" + LANDSCAPE_BODY),
 'day': ('At a glance, day', 'dest-{key}-light', 'The At a glance section in the light theme', '3:2', False, '2,000 px', 'Photos tab › At a glance › Daytime',
        """Photo {n} of {total}: dest-{key}-light, At a glance in daylight (Lime Fusion). Follow the brief.
A campus with {campus}. Two or three students walk or talk in the right third of the frame.
- The left 45% is calm and low in detail (a soft path, lawn, wall or water), pale and airy, close to off-white #FAFAF6: the website's text sits there.
- The top 15% and the bottom 20% are quiet too.
- Medium-wide, never a close-up: people are seen from about the knees up, and the tallest head is about one sixth of the image height.
- About 35 mm at f/5.6, focus on the nearest face.
- Late-morning daylight in open shade, a gentle green-gold bounce from the grass, fresh greens, clean warm whites, no blown highlights.
Landscape 3:2."""),
 'dark': ('At a glance, evening', 'dest-{key}-dark', 'The At a glance section in the dark theme', '3:2', False, '2,000 px', 'Photos tab › At a glance › Evening',
        """Photo {n} of {total}: dest-{key}-dark, the evening twin of photo {day} (Crimson × Midnight).
Edit photo {day}: keep exactly the same place, the same people in the same clothes, the same viewpoint and framing. Change only the time and the light:
- blue hour, with one warm key light from lamps or lit windows;
- cool midnight-slate shadows (#151D23) that keep their detail;
- crimson is the only strong colour;
- the calm left side becomes a soft, dark slate close to #14181C;
- fine low-light grain, like ISO 800, with faces still sharp.
Landscape 3:2."""),
 'cut': ('Hero cut-out (optional)', 'students-{key}', 'Its home hero scene, with the landscape. Only two hero places are free: make this only for the destinations you choose for the hero', '3:2', False, '1,536 px, transparent', 'Hero scene tab › Student cut-out',
        """Photo {n} of {total}: students-{key}, the cut-out for the home hero. Follow the brief.
Two university students walk towards the camera side by side, turned slightly towards each other mid-conversation: one Sri Lankan, the other an international classmate. One holds books or a notebook against the chest, both wear backpacks, and one gestures while talking.
Framing, exactly like the reference cut-out:
- seen from mid-thigh up, with the bottom edge crossing the thighs;
- together they fill about 90% of the width, centred;
- the top of the taller head is just below the top edge (2 to 4% of the height);
- each head, from the top of the hair to the chin, is a quarter of the image height.
About 50 mm at f/8, both sharp. Soft daylight from the same side and with the same warmth as the landscape, photo {land}.
Background: transparent (a PNG with no background). If you can't make it transparent, use a plain, even mid-grey (#8C949C) with no floor, shadow or vignette. Clean edges on every hair strand, and clear gaps between arms and bodies.
Landscape 3:2."""),
 'head': ('Page header (optional)', 'page-{key}', 'The top of its page. Without it, the page uses Europe’s landscape', '16:9', True, '2,048 px', 'Photos tab › Page header',
        """Photo {n} of {total}: page-{key}, the landscape for the top of its page. Follow the brief.
""" + LANDSCAPE_BODY),
}
ORDER_WORLD = ['c1', 'c2', 'c3', 'land', 'day', 'dark', 'cut']
ORDER_EUROPE = ['c1', 'c2', 'c3', 'day', 'dark', 'head']

FIXES = [
 ('Not sharp enough', 'Make the same photo again, sharper and crisper: fine detail in faces, hair, fabric and buildings, with no softness or smoothing. Keep everything else the same.'),
 ('Too yellow or orange', 'Make the same photo again with a neutral white balance: clean white whites and true skin tones, with no yellow or orange tint. Keep everything else the same.'),
 ('Text or a logo appeared', 'Make the same photo again without any readable text, signs, logos or lettering. Keep everything else the same.'),
 ('People too large', 'Make the same photo again from further back, so the people are smaller in the frame: the tallest head about one sixth of the image height. Keep everything else the same.'),
 ('Hands or faces look wrong', 'Make the same photo again with natural hands (five fingers each) and natural, undistorted faces and glasses. Keep everything else the same.'),
 ('Looks like a render', 'Make the same photo again as a real camera photograph: natural light, real textures and fine film-like grain, not a 3D render or illustration. Keep everything else the same.'),
]

REFS = [
 ('ref-1-landscape-sydney.jpg', 'Hero landscape: view, branch framing, sky, colour'),
 ('ref-2-landscape-london.jpg', 'Hero landscape at sunset'),
 ('ref-3-cutout.png', 'Hero cut-out framing, on a transparent background'),
 ('ref-4-campus-life.jpg', 'Campus life: people scale, clothes, accents'),
 ('ref-5-campus-group.jpg', 'Campus life: a group at a table'),
 ('ref-6-day.jpg', 'Lime Fusion daylight: calm left side, person on the right'),
 ('ref-7-evening.jpg', 'Crimson × Midnight evening: one warm light, slate shadows'),
]
