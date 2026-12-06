# Destinations menu photos: prompts (decision 48)

The owner asked (6 December 2026): the photo on the right of the Destinations menu, full height down to the separator, showing "a student with crisp details similar to the other images, wearing their national dress in the famous destination country landmark in the background. National dress in the colours of their flag. Male or female, from thighs to head like in our hero cut-outs."

- **Where it shows:** the Destinations menu on desktop, on the right, for the destination pointed at or focused. Until a photo arrives, the menu crops the destination's lead gallery photo.
- **Size:** portrait 2:3, 1024 × 1536 px (or larger at 2:3). The menu shows it about 230 × 350 px, at twice that on sharp screens.
- **Two versions per destination** (the owner: "also need day and night versions"): `menu-<key>.png` in daylight (Lime Fusion, light theme) and `menu-<key>-night.png` at blue hour (Crimson × Midnight, dark theme), the same student, pose, clothes and framing in both, as with the night hero photos (decision 39). Keys in the table below. Send them in one go and they are installed as built-in photos.

## How to make them

1. In the image tool, attach for the look:
   - `assets/students-uk.webp`, for how crisp the people are and their scale;
   - `assets/lf-uk-1-2000w.jpg`, for the daylight colours;
   - `assets/bg/why-dark-2000w.jpg`, for the evening colours.
2. Paste the shared prompt, then the destination's line from the table: the day photo first, then its night version from it.
3. Check each image against the list at the end before keeping it.

## The shared prompt

```text
Create one photograph, portrait 2:3, 1024 × 1536 px.

THE STUDENT: one young Sri Lankan university student (aged about 19 to 23), [MAN OR WOMAN, from the destination's line], standing relaxed and smiling naturally, looking slightly off camera, holding a notebook or a backpack strap. Natural skin texture, real hair, real fabric; a real person photographed, not a model shoot.

THE FRAMING: from mid-thigh to the top of the head, like a half-length portrait. The student stands slightly left of centre; the top of the head sits about 12% below the top edge, so the face is in the upper third. Nothing is cropped at the sides of the body. The lower quarter of the frame stays calm (it holds a caption on a soft dark gradient), so keep the face and hands out of it.

THE CLOTHES: [CLOTHES, from the destination's line]. Worn the way a student would wear them today: neat, respectful and comfortable, never a costume or a joke. The colours are clear but natural, in good fabric.

THE PLACE: [LANDMARK, from the destination's line], clearly recognisable in the middle distance behind the student, softly out of focus but sharp enough to know at a glance. Daylight with soft warm sun from one side, a clean sky. A few distant people may be in the background, small and blurred.

STYLE: a crisp, sharp photograph with real detail in the face, hair, eyes and fabric; natural daylight colours with a gentle warmth; shot on a full-frame camera with an 85 mm lens at about f/2.8. Ultra sharp on the student's eyes.

RULES: no flags, no readable text, signs, logos, crests, brand names or university names anywhere; no watermark, no frame, no border. One student only, in the foreground.
```

## The night version (from each day photo)

```text
Now make the night version of the photo you just made, named <file>-night.png. Keep exactly the same student, face, pose, hands, clothes, framing and landmark position; change only the time of day and the light.

LIGHT AND COLOUR: blue hour, just after sunset. A deep midnight-slate sky (#151D23 to #252B31) that keeps its detail; the landmark lit up as it is at night, with warm lights in its windows and along its edges. One motivated warm key light on the student's face from the side (a street lamp or a lit shop front), with soft fill about one to two stops lower, and a subtle cool edge light. A few soft crimson city lights (#E7474B, #C92F3C) in the blurred background. The clothes keep their own colours, true to life in the evening light; the skin keeps its natural colour with no colour cast.

FINISH: crisp and sharp as the day photo, ultra sharp on the eyes; detail kept in the lit windows and in the dark clothing; fine real low-light grain like ISO 800 to 1600; no clipping.
```

## Each destination

The clothes use the flag's colours. Where a country has no single national dress, or where its traditional dress is sacred or tied to faith, the student wears smart modern clothes in the flag's colours instead of a costume. These are the United Kingdom, the United States, Canada, Australia, New Zealand (Māori garments are taonga, treasured cultural objects), Singapore and the United Arab Emirates. Men and women alternate.

| File | Student | Clothes (flag colours) | Landmark |
|---|---|---|---|
| `menu-uk.png` | woman | a navy wool coat over a white top, a red knitted scarf | Westminster and the Houses of Parliament with Big Ben, across the Thames |
| `menu-au.png` | man | a navy overshirt, white T-shirt, a red detail on the sleeve or bag | the Sydney Opera House and Harbour Bridge across the harbour |
| `menu-nz.png` | woman | a navy jacket, white top, a red scarf or bag | Auckland's Sky Tower and skyline across Waitematā Harbour |
| `menu-ca.png` | man | a red wool jacket, white scarf | Toronto's CN Tower above the Lake Ontario waterfront in autumn |
| `menu-us.png` | woman | a navy blazer, white shirt, a red scarf | the Statue of Liberty across New York Harbor |
| `menu-europe.png` | man | a blue jacket with a golden-yellow scarf (the European Union's blue and gold) | a canal-side European university town with old gabled houses and a church tower |
| `menu-my.png` | woman | a baju kurung in red and white with blue and yellow details, with a soft headscarf | the Petronas Twin Towers in Kuala Lumpur |
| `menu-ae.png` | man | smart modest clothes: a white shirt and dark trousers with a green and red detail (not a kandura) | the Burj Khalifa above the Dubai skyline |
| `menu-jp.png` | woman | a kimono in white with red patterns and a red obi | Mount Fuji with the five-storey Chureito Pagoda, cherry blossom in the foreground |
| `menu-kr.png` | man | a hanbok in white with red and blue details and a dark vest | Gyeongbokgung Palace in Seoul, with the mountains behind |
| `menu-cn.png` | woman | a qipao in red with golden-yellow embroidery | the Great Wall winding over green hills |
| `menu-in.png` | man | a kurta in saffron and white with a green stole | the Taj Mahal, seen across its gardens |
| `menu-sg.png` | woman | a smart red top and white trousers | Marina Bay Sands and the Merlion across Marina Bay |
| `menu-ie.png` | man | a cream Aran knit jumper with a green scarf and an orange detail | the Ha'penny Bridge over the River Liffey in Dublin |
| `menu-de.png` | woman | a black coat, a red top, a golden-yellow scarf | the Brandenburg Gate in Berlin |
| `menu-nl.png` | man | a navy jacket, white shirt, a red scarf | Amsterdam's gabled canal houses along a canal with bicycles |
| `menu-fr.png` | woman | a white-and-navy Breton striped top, a navy jacket, a red scarf | the Eiffel Tower, seen from the Seine |
| `menu-it.png` | man | a white shirt, a green jacket, a red scarf | the Colosseum in Rome |
| `menu-se.png` | woman | a blue coat with a yellow knitted scarf | Stockholm's old town waterfront, Gamla Stan |
| `menu-fi.png` | man | a white knit jumper with blue patterns | Helsinki Cathedral above the Senate Square steps |
| `menu-dk.png` | woman | a red coat with a white knitted scarf | the coloured townhouses of Nyhavn along the canal in Copenhagen |
| `menu-no.png` | man | a Norwegian knit jumper in red, white and navy | the wooden wharf houses of Bryggen in Bergen, mountains behind |
| `menu-pl.png` | woman | a white blouse with a red jacket | Wawel Castle in Kraków across the Vistula |
| `menu-at.png` | man | a red jacket over a white shirt, in a smart Austrian cut | Schönbrunn Palace in Vienna |
| `menu-ch.png` | woman | a red coat with a white scarf | the Matterhorn above an alpine village |
| `menu-hu.png` | man | a white shirt with red and green folk embroidery on the collar and cuffs | the Hungarian Parliament on the Danube in Budapest |
| `menu-es.png` | woman | a red top with a golden-yellow scarf | the Sagrada Família in Barcelona |
| `menu-cy.png` | man | a white linen shirt with a copper-orange and olive-green scarf | Petra tou Romiou, the rock on the Cyprus coast |
| `menu-mt.png` | woman | a white dress with a red cardigan | Valletta's skyline and bastions across the Grand Harbour |
| `menu-lv.png` | man | a deep carmine-red jacket over a white shirt | the spires of Riga's old town |
| `menu-lt.png` | woman | a golden-yellow top, a green jacket, a red scarf | Vilnius old town and Gediminas Tower |

## Check each image before keeping it

- [ ] One student, from mid-thigh to the head, face in the upper third, nothing in the lower quarter but clothes.
- [ ] The landmark is recognisable at a glance.
- [ ] Crisp eyes, hair and fabric, at least as sharp as the hero cut-outs.
- [ ] The clothes are respectful and in the flag's colours; no flag, text, logo or crest anywhere.
- [ ] Day: natural daylight colours, close to the gallery photos. Night: blue hour, the landmark lit, the same framing as its day photo.
- [ ] Hands and fingers look right; no extra people in front.
