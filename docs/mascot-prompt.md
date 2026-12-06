# The edventure mascot: prompt (decision 45, proposed)

The owner asked (6 December 2026): "Give me a comprehensive prompt to generate a 3D brand mascot for our brand... so I can use it for AI agent."

**Proposed concept** (the owner chooses; this is a proposal, not approved brand guidance): a young Sri Lankan elephant, the guide who never forgets the way.
- Elephants are known for memory and close families: a calm guide for a decision students make with their families.
- Sri Lankan, without flags or ceremony.
- Its curled trunk echoes the route line; it carries a route map and a satchel with the logo's two marks as a small badge.
- A young calf, without tusks.
- The brand colours: lime scarf, deep red and crimson satchel, slate details.
- For the AI agent: a large head and a clear silhouette that reads at 40 px, with a set of states (hello, listening, thinking, explaining, done, sorry, goodbye).

**Attach in ChatGPT:**
- `01-edventure-logo.png`, for the two marks;
- `02-brand-colours.png`.

**Then** use the second prompt in a text-to-3D or image-to-3D tool (or give it to a 3D artist) with image 02, the turnaround.

## Prompt 1: the character, its sheets and the agent's states

```text
Create an original 3D brand mascot for edventure, an honest study-abroad advice service for students and their families in Sri Lanka. The mascot will be the friendly face of the brand's AI assistant on its website, so it must read clearly as a tiny chat avatar and as a large illustration.

Attached: file 01 is the edventure logo (use only its two small corner marks, the red and the lime chevron, as described below); file 02 is the brand colour palette with exact hex values. Do not make anything from these files except as described.

Work through the images below in order, one at a time, without stopping, without asking me anything and without writing anything between the images. When all are done, put them in one zip file called edventure-mascot.zip, each named as listed.

THE CHARACTER (keep exactly the same in every image)
- A young Sri Lankan elephant calf, about 2.5 heads tall, standing upright on two legs like a friendly guide. Gender-neutral, age-neutral, kind and calm, quietly confident: a trusted older-sibling guide, never silly or babyish.
- Head: large and round, soft rounded ears, a short trunk that ends in a gentle curl (the curl echoes a route line on a map), no tusks. Big, warm, dark slate eyes with soft catchlights, subtle brows, a small closed-mouth smile.
- Body: warm grey skin (#9AA0A6) with very subtle, fine skin texture and a faint pink tint inside the ears.
- Outfit:
  - a lime knitted neck scarf (#B8D856) with visible knit stitches, tied loosely;
  - a small canvas messenger satchel across the body in Deep Red (#C92F3C) with a Crimson (#E7474B) flap and Slate (#252B31) stitching and buckle;
  - on the satchel flap, a small round badge carrying only the logo's two corner chevrons (one red, one lime) from file 01. No letters, no words.
- Prop it often holds: a folded paper route map with a lime dotted route line and small slate nodes on it (no place names, no text).
- Never: tusks, flags, national or religious symbols, ceremonial decoration or caparisons, graduation caps or certificates, money, real landmarks, university names or crests, text, letters, numbers, watermarks.

STYLE AND QUALITY
- Stylised 3D character render, original design (not based on any existing character or studio): soft rounded forms, appealing simple shapes, a clear readable silhouette.
- Materials: matte soft-touch vinyl and clay-like skin with gentle subsurface scattering, real knit on the scarf, woven canvas and stitching on the satchel, paper grain on the map.
- Light: soft studio lighting, a large warm key light from the upper left, soft fill, a subtle cool rim light, a soft contact shadow under the feet.
- Ultra crisp, high detail, clean edges, no noise, no blur, no painterly look.
- Colour: only the palette in file 02. No purple or blue glow, no neon, no rainbow colours.
- Background: transparent unless stated. Centred, with a little space around the character, never cropped.

THE IMAGES
01 mascot-hero.png (square, transparent): full body, three-quarter view, standing relaxed, one hand holding the folded route map, a warm welcoming smile.
02 mascot-turnaround.png (landscape, plain light grey #EEF0EC background): character sheet in a neutral A-pose, same scale, side by side: front, three-quarter, side and back views. No labels.
03 mascot-expressions.png (landscape, plain light grey #EEF0EC background): six head-and-shoulders views in a 3 × 2 grid, same size: happy, listening (ears slightly forward, attentive), thinking (eyes up, trunk curled to the chin), explaining (open friendly expression), delighted, gently apologetic. No labels.
04 state-hello.png (square, transparent): full body, waving hello with one hand, inviting.
05 state-listening.png (square, transparent): full body, leaning in slightly, ears forward, attentive, holding the map against the chest.
06 state-thinking.png (square, transparent): full body, studying the open map; above it, a short lime dotted route line floats with three small slate nodes, the last one lime.
07 state-explaining.png (square, transparent): full body, the trunk gesturing towards a blank cream paper card held in the other hand (no text on the card).
08 state-done.png (square, transparent): full body, a small happy celebration, holding up a single lime route node like a small glowing bead; calm joy, not over the top.
09 state-sorry.png (square, transparent): full body, gently apologetic, one hand on the chest, the other offering a blank document with a small slate seal (meaning "here is the official source"); kind, not sad.
10 state-goodbye.png (square, transparent): full body, a small wave, satchel on, turning slightly as if setting off on the route.
11 avatar-dark.png (square): head and shoulders, three-quarter view, centred in a circle filled with Slate #252B31; friendly smile. It must still read clearly at 40 × 40 px: big simple shapes, strong silhouette.
12 avatar-light.png (square): the same avatar in a circle filled with Off-white #FAFAF6.
```

## Prompt 2: the 3D model (text-to-3D or image-to-3D tool, or a 3D artist)

```text
Build a production 3D model of this character from the attached turnaround (image 02) and hero (image 01): an original stylised young Sri Lankan elephant calf mascot for edventure, standing on two legs, about 2.5 heads tall, no tusks, lime knitted neck scarf (#B8D856), Deep Red (#C92F3C) canvas satchel with a Crimson (#E7474B) flap and Slate (#252B31) stitching, a small round badge with two chevrons (one red, one lime), warm grey skin (#9AA0A6).
- Pose: neutral A-pose for rigging; a second file in the relaxed hero pose.
- Mesh: watertight, clean quad topology, about 20,000 to 40,000 polygons, symmetric where the design is symmetric, separate meshes for the body, eyes, scarf, satchel and badge.
- Materials: PBR (base colour, roughness, normal; subsurface for the skin), 2K and 4K textures, matte soft-touch vinyl skin, knit scarf, woven canvas satchel. Colours exactly as given.
- Rig: humanoid skeleton with face controls (blinks, brows, ears, trunk curl, smile) for the assistant's states: hello, listening, thinking, explaining, done, sorry and goodbye.
- Export: GLB (web) and USDZ, real-world scale, origin at the feet, facing +Z.
- No text, logos or letters anywhere except the two-chevron badge.
```

## Using it for the AI agent

- The avatar (11 and 12) is the assistant's face in the chat; the states (04 to 10) match what the assistant is doing:
  - hello when it opens;
  - listening while the person types;
  - thinking while it works;
  - explaining with an answer;
  - done when a plan or booking is complete;
  - sorry when it can't help and points to the official page;
  - goodbye when it closes.
- Keep the brand's honesty: the assistant says plainly that it is an automated assistant, and visa answers still link to official pages.
- Not yet on the site: adding the mascot or an assistant is a separate decision.
