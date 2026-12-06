# Destinations menu photos: prompts (decision 48)

The owner asked (6 December 2026) for the photo on the right of the Destinations menu, full height down to the separator: a student with crisp details like the other images, in national dress in the colours of the flag, at the destination's best-known landmark, from the thighs to the head like the hero cut-outs. Then: "also need day and night versions", and "the student should be a destination national (citizen); the background climate should be specific to the destination; the person in the image should always be the same across all the photos".

- **Where it shows:** the Destinations menu on desktop, on the right, for the destination pointed at or focused. Until the photos arrive, the menu crops the destination's lead gallery photo.
- **Files:** for each destination, `menu-<key>.png` (daylight, light theme) and `menu-<key>-night.png` (blue hour, dark theme): 62 photos, portrait 2:3, 1024 × 1536 px. The menu shows them about 230 × 350 px, at twice that on sharp screens.
- **One series:** the same pose, position, size and framing in every photo; the same person in a destination's day and night photos. (Read as consistency: one person cannot also be a citizen of every country.)
- **The student** is a young citizen of the destination, described without stereotypes.
- **Clothes** in the flag's colours. Where a country has no single national dress (the UK, the US, Canada, Australia, Singapore) or its traditional garments are sacred (New Zealand's Māori taonga), smart modern clothes in the flag's colours. The UAE: a white kandura with a scarf in the flag's colours, as worn on National Day.
- **Weather and season** typical of each destination, kept in the night version (rain stays wet, snow stays snowy).
- **No flags** in the images (the photo rules); the clothes carry the colours.

## How to make them

1. Attach for the look: `assets/students-uk.webp` (how crisp the people are and their scale), `assets/lf-uk-1-2000w.jpg` (daylight colours), `assets/bg/why-dark-2000w.jpg` (evening colours).
2. Paste the prompt below. Tools often stop partway through 62 images: run it in batches (1–10, 11–20...) and say "continue from number N".
3. Check each image against the list at the end.

## The prompt

```text
Create 62 photographs: for each destination below, first its DAY photo, then its NIGHT version made from that same photo. Work in the order listed, without stopping and without asking me anything between them. Name each file exactly as listed. When all are done, put them in one zip file called edventure-menu-photos.zip.

Attached for reference: a cut-out of two students (match how crisp and detailed the people are), a daylight campus photo (match its natural, gently warm colours) and an evening photo (match its blue-hour colours). Do not copy anything else from them.

ONE SERIES: all 62 photos must look like one consistent set, shot by the same photographer on the same camera, with the person in exactly the same pose, position, size and framing in every photo. Only the person, their clothes, the landmark, the weather and the time of day change from destination to destination. The day and night photos of one destination show the very same person.

EVERY PHOTO

Size: portrait 2:3, 1024 × 1536 px.

The student: one young university student (aged about 19 to 23) who is a citizen of the destination country, a local you would meet on a campus there, a man or a woman as listed. A natural, everyday look; never a stereotype or a caricature. Natural skin texture, real hair, real fabric: a real person photographed, not a model shoot.

The pose (the same in every photo): standing, body turned slightly to the right, face towards the camera at a slight angle, a warm natural smile; the left hand holds a closed notebook against the body at waist height, the right hand rests on a backpack strap over the right shoulder.

The framing (the same in every photo): from mid-thigh to the top of the head, like a half-length portrait. The student stands slightly left of centre. The top of the head sits about 12% below the top edge, so the face is in the upper third. Nothing is cropped at the sides of the body. Keep the lower quarter of the frame calm, with only clothes in it (a caption goes there), and keep the face and hands out of it.

The clothes: as listed, in the colours of the country's flag, suited to the weather listed. Worn the way a student would wear them today: neat, respectful and comfortable, never a costume or a joke. Clear but natural colours, in good fabric.

The place and weather: the listed landmark, clearly recognisable in the middle distance behind the student, softly out of focus but easy to know at a glance, in the weather and season listed for that destination (it should feel like that country's climate). A few distant people may be in the background, small and blurred.

Style: a crisp, sharp photograph with real detail in the face, hair, eyes and fabric, as if shot on a full-frame camera with an 85 mm lens at about f/2.8. Ultra sharp on the student's eyes.

Rules: no flags, no readable text, signs, logos, crests, brand names or university names anywhere; no watermark, frame or border. One student only, in the foreground. Hands and fingers must look natural.

DAY PHOTO (menu-<key>.png): daytime light that fits the listed weather; natural colours with a gentle warmth.

NIGHT PHOTO (menu-<key>-night.png): the same photograph as its day photo, with exactly the same person, face, pose, hands, clothes, framing and landmark position; change only the time of day and the light, keeping the destination's weather (rain stays wet, snow stays snowy). Blue hour, just after sunset: a deep midnight-slate sky (#151D23 to #252B31) that keeps its detail; the landmark lit up as it is at night, with warm lights in its windows and along its edges. One warm key light on the student's face from the side (a street lamp or a lit shop front), soft fill about one to two stops lower, and a subtle cool edge light. A few soft crimson city lights (#E7474B, #C92F3C) in the blurred background. The clothes keep their own colours, true to life in the evening light; the skin keeps its natural colour with no colour cast. As crisp as the day photo, with fine real low-light grain like ISO 800 to 1600 and no clipped highlights.

THE DESTINATIONS (key: student; clothes; landmark; weather). Make menu-<key>.png, then menu-<key>-night.png, for each.

1. uk: a British woman; a navy wool coat over a white top, a red knitted scarf; Westminster and the Houses of Parliament with Big Ben, across the Thames; a soft grey overcast autumn day after light rain, damp shining pavements.
2. au: an Australian man; a navy overshirt, a white T-shirt, a red detail on the sleeve or bag; the Sydney Opera House and Harbour Bridge across the harbour; bright clear summer sunshine and a deep blue sky.
3. nz: a New Zealand woman; a navy jacket, a white top, a red scarf or bag; Auckland's Sky Tower and skyline across Waitematā Harbour; a fresh, breezy day with sunlit clouds over the water.
4. ca: a Canadian man; a red wool jacket, a white scarf; Toronto's CN Tower above the Lake Ontario waterfront; a crisp, cold autumn day with red maple leaves.
5. us: an American woman; a navy blazer, a white shirt, a red scarf; the Statue of Liberty across New York Harbor; a crisp, clear autumn day with a bright blue sky.
6. europe: a European man; a blue jacket with a golden-yellow scarf; a canal-side European university town with old gabled houses and a church tower; a mild spring day with soft sun.
7. my: a Malaysian woman; a baju kurung in red and white with blue and yellow details, with a soft headscarf; the Petronas Twin Towers in Kuala Lumpur; a hot, humid tropical day with lush green trees and tall white clouds.
8. ae: an Emirati man; a white kandura with a scarf in the flag's green, white, black and red, as worn on National Day; the Burj Khalifa above the Dubai skyline; a hot, dry, sunny desert day with a light heat haze.
9. jp: a Japanese woman; a kimono in white with red patterns and a red obi; Mount Fuji with the five-storey Chureito Pagoda; a mild spring day with cherry blossom in full bloom.
10. kr: a Korean man; a hanbok in white with red and blue details and a dark vest; Gyeongbokgung Palace in Seoul, with the mountains behind; a crisp, clear autumn day with golden ginkgo and red maple leaves.
11. cn: a Chinese woman; a qipao in red with golden-yellow embroidery; the Great Wall winding over green hills; a clear late-spring day with a light haze over the hills.
12. in: an Indian man; a kurta in saffron and white with a green stole; the Taj Mahal, seen across its gardens; a warm, hazy day with soft golden sunlight.
13. sg: a Singaporean woman; a smart red top and white trousers; Marina Bay Sands and the Merlion across Marina Bay; a hot, humid tropical day with bright sun and tall clouds.
14. ie: an Irish man; a cream Aran knit jumper with a green scarf and an orange detail; the Ha'penny Bridge over the River Liffey in Dublin; a soft, damp day with grey clouds and a break of sunshine.
15. de: a German woman; a black coat, a red top, a golden-yellow scarf; the Brandenburg Gate in Berlin; a cool, clear autumn day with golden leaves.
16. nl: a Dutch man; a navy jacket, a white shirt, a red scarf; Amsterdam's gabled canal houses along a canal with bicycles; a breezy spring day with fast-moving clouds and bright spells.
17. fr: a French woman; a white-and-navy Breton striped top, a navy jacket, a red scarf; the Eiffel Tower, seen from the Seine; a mild spring day with soft sunshine.
18. it: an Italian man; a white shirt, a green jacket, a red scarf; the Colosseum in Rome; a warm, sunny Mediterranean day with a deep blue sky.
19. se: a Swedish woman; a blue coat with a yellow knitted scarf; Stockholm's old town waterfront, Gamla Stan; a crisp, cold winter day with low golden sun and a little snow.
20. fi: a Finnish man; a white knit jumper with blue patterns under an open blue winter jacket; Helsinki Cathedral above the Senate Square steps; a snowy winter day with low sun and snow on the steps.
21. dk: a Danish woman; a red coat with a white knitted scarf; the coloured townhouses of Nyhavn along the canal in Copenhagen; a cool, breezy spring day with bright clouds.
22. no: a Norwegian man; a Norwegian knit jumper in red, white and navy; the wooden wharf houses of Bryggen in Bergen, mountains behind; a cool, fresh day with snow on the mountain tops and wet cobbles.
23. pl: a Polish woman; a white blouse with a red jacket; Wawel Castle in Kraków across the Vistula; a crisp autumn day with golden trees along the river.
24. at: an Austrian man; a red jacket over a white shirt, in a smart Austrian cut; Schönbrunn Palace in Vienna; a cold, clear winter day with snow on the gardens.
25. ch: a Swiss woman; a red coat with a white scarf; the Matterhorn above an alpine village; a cold, crystal-clear day with fresh snow on the peak.
26. hu: a Hungarian man; a white shirt with red and green folk embroidery on the collar and cuffs; the Hungarian Parliament on the Danube in Budapest; a warm, sunny early-summer day.
27. es: a Spanish woman; a red top with a golden-yellow scarf; the Sagrada Família in Barcelona; a hot, sunny day with a deep blue sky.
28. cy: a Cypriot man; a white linen shirt with a copper-orange and olive-green scarf; Petra tou Romiou, the rock on the Cyprus coast; a hot, very clear Mediterranean day with a turquoise sea.
29. mt: a Maltese woman; a white dress with a red cardigan; Valletta's skyline and bastions across the Grand Harbour; a bright, warm Mediterranean day, the honey-coloured stone glowing.
30. lv: a Latvian man; a deep carmine-red jacket over a white shirt; the spires of Riga's old town; a cool, overcast early-winter day with a light frost.
31. lt: a Lithuanian woman; a golden-yellow top, a green jacket, a red scarf; Vilnius old town and Gediminas Tower; a crisp autumn day with golden leaves.
```

## Check each image before keeping it

- [ ] The same pose, position and framing as the rest of the set; the face in the upper third; only clothes in the lower quarter.
- [ ] The day and night photos of a destination show the same person, pose and framing.
- [ ] The landmark is recognisable at a glance, in the destination's weather.
- [ ] Crisp eyes, hair and fabric, at least as sharp as the hero cut-outs.
- [ ] The clothes are respectful and in the flag's colours; no flag, text, logo or crest anywhere.
- [ ] Hands and fingers look right; no extra people in front.
