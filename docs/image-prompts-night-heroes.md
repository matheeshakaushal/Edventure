# Night versions of the destination header photos (decision 39)

The owner asked (6 December 2026): "for each destination hero image, I need night version as crisp as day image. Please give me prompt to generate all at once. Image need to be ultra crisp. similar to the home hero images."

- **30 photos:** the 12 hero landscapes outside Europe (`scene-<key>`, shown in the home hero and at the top of their destination page) and the 18 European country page headers (`page-<key>`). Europe already has its night version (`scene-europe-night`, locked).
- **What to attach in ChatGPT:** `edventure-day-photos.zip`, unzipped (made from the site's own files):
  - `00-style-reference.jpg`: Europe's day and night, side by side;
  - `01` to `12`: the hero landscapes at 2,048 px (16:9);
  - `13` to `30`: the page headers as first made, at 1,536 × 1,024 (3:2).
- **Coming back:** each night version is named `<slot>-night.png`. A 3:2 night version is cropped to 16:9 around the middle, as its day photo was, so the two line up when the theme switches. ChatGPT saves at 1,536 px; an upscale (Upscayl) before installing keeps them as crisp as the 2,048 px day photos.
- **The day photos are not changed.** Hero images change only when the owner asks; this adds dark-theme versions beside them.

## The prompt

```text
Make a night version of each of my attached photos, for the dark theme of the edventure website.

File 00 is a style reference only: on the left a day photo from the website, on the right its night version. Match that look. Do not make anything from file 00.

Files 01 to 30 are named by their place on the website (for example 01-scene-uk). Work through them in order, one image at a time, without stopping, without asking me anything and without writing anything between the images. When all of them are done, put them in one zip file called edventure-night-photos.zip, each named after its photo with -night added (01-scene-uk becomes scene-uk-night.png).

FOR EVERY IMAGE
- The same photograph, later in the day: same viewpoint, same lens, same framing. Every building, bridge, tower, tree, branch, rock and shoreline stays exactly where it is, at the same size and shape. Only the light changes.
- Time: blue hour, about 20 to 30 minutes after sunset. A clear deep blue sky that darkens towards the top, with a little light left near the horizon. Not black. No stars, no moon, no dramatic clouds. Keep the upper middle of the sky calm and plain.
- Lights: windows lit warm (about 3000 K) in a natural, uneven pattern; street lamps and bridge lamps on; landmarks floodlit the way they really are at night. Long, sharp reflections of the lights in the water.
- Colour: cool midnight-slate shadows (#151D23) that keep their detail, warm lamplight, natural colours. At most one small crimson accent (#E7474B) where it fits naturally, such as a red tram, a boat or a rear light. No neon glow, no purple or teal colour cast.
- The branch or foliage in the corner stays, now darker and softly lit by the nearest lamps, with every leaf still defined.
- Ultra crisp, as sharp as the attached photo: shot on a tripod with a full-frame camera, 24-70 mm lens, ISO 100, f/8, a 4-second exposure. No grain, no noise, no blur, no smoothing, no painterly or illustrated look, no HDR halos. Fine detail in stonework, windows, railings, leaves and the water. A real night photograph with detail everywhere: no crushed blacks, no blown-out lights.
- Size: landscape 3:2 at the largest size (1536 x 1024). Where an attached photo is wider than 3:2 (files 01 to 12), keep its whole width and add a little more sky at the top and water or ground at the bottom. Never crop its sides.
- Nothing new: no people near the camera, no text, signs, logos, flags, watermarks or fireworks.

THE PHOTOS
01 scene-uk: Westminster and the Houses of Parliament across the Thames. Parliament floodlit gold, the clock faces glowing, Westminster Bridge lamps on. The day photo is a sunset: make it full blue hour.
02 scene-au: the Sydney Opera House with its sails lit white, and the Harbour Bridge lit along its arch.
03 scene-nz: Auckland's Sky Tower lit and the city skyline across Waitemata Harbour; the lawn and bushes in front in soft darkness.
04 scene-ca: Toronto's CN Tower lit and the skyline across Lake Ontario; the red maple branch in the top left.
05 scene-us: the Boston skyline across the Charles River, the Longfellow Bridge's towers and lamps lit.
06 scene-my: the Petronas Twin Towers lit silver-white and the Kuala Lumpur skyline across the lake; the park trees in front.
07 scene-sg: Marina Bay Sands and the skyline lit across the bay, the ArtScience Museum softly lit.
08 scene-ae: the Dubai skyline across the Dubai Water Canal, with the Burj Khalifa lit.
09 scene-jp: Tokyo Skytree lit in its real soft blue light beside the Sumida River; the cherry blossom in the top left softly lit by lamps.
10 scene-kr: Seoul across the Han River, N Seoul Tower lit on Namsan, the bridge lamps on.
11 scene-cn: Shanghai's Pudong skyline lit across the Huangpu: the Oriental Pearl Tower, the Shanghai Tower and their neighbours.
12 scene-in: Mumbai's Marine Drive curving round the bay, its long line of street lamps glowing.
13 page-at: Vienna's Karlskirche floodlit, reflected in its pool.
14 page-ch: Zurich's old town along the Limmat, the two towers of the Grossmunster floodlit.
15 page-cy: the Limassol seafront and marina across the water, promenade lamps and boat lights on.
16 page-de: Heidelberg's Old Bridge with its lamps, the old town, and the castle floodlit on the hillside, across the Neckar.
17 page-dk: Nyhavn's coloured townhouses along the canal in Copenhagen, windows and cafe lights warm, boats on the water.
18 page-es: Salamanca's cathedral floodlit gold above the old town, the Roman bridge across the Tormes.
19 page-fi: Helsinki Cathedral floodlit white above the South Harbour.
20 page-fr: the stone bridge over the Seine in Paris, its lamps on and the windows of the buildings behind lit.
21 page-hu: Budapest's Chain Bridge lit along its chains, the castle on the hill floodlit, across the Danube.
22 page-ie: Dublin's Ha'penny Bridge with its lamps lit over the Liffey, the quay buildings' windows warm.
23 page-it: Florence's Ponte Vecchio lit across the Arno, its little shop windows glowing.
24 page-lt: Vilnius old town and its church towers floodlit across the Neris.
25 page-lv: the spires of Riga's old town floodlit across the Daugava.
26 page-mt: Valletta's dome, spire and bastions floodlit gold across the harbour.
27 page-nl: Amsterdam's gabled canal houses with lit windows, bridge lights on, boats along the canal.
28 page-no: Bergen's wooden wharf houses lit along the harbour, the mountain dark blue behind; the rowan berries in the top left.
29 page-pl: Wawel Castle and cathedral floodlit on the hill, across the Vistula in Krakow.
30 page-se: Stockholm's old town waterfront across the water, the church spire floodlit.
```
