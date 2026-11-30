# edventure back end: build prompt

Written in v1.17 at the owner's request: *"I have a plan to extend study destinations time to time and remove some destinations time to time. Therefore, I want a back end with relevant options to switch on and off these from back end. For Europe destinations keep the hero as it is, and all other destinations should also include on the home page hero as well. Give an option from the back end to enable each destination for this as well. The back end also match to our theme and should flexible to change the things on the front end."*

**How to use it.** Start a Claude Code session on this repository and paste everything below the line, or give this file to a developer. It is written for the person or agent who will build the back end in this repository.

**Status (v1.18):**
- **Built:** phases 1 to 3 (content and build, switches, and the admin with the local adapter) and the documentation (phase 5). The owner's guide is `docs/admin-guide.md`.
- **Built in v1.19:** phase 4 (owner's answers: only the owner signs in, with GitHub; hosting assumed Cloudflare Pages). The owner's setup steps are in `docs/hosting-setup.md`.
- **Route pickers with more than six stops:** built as a route that scrolls sideways (section 7.2). The other design, European countries folded under a Europe node, is available if the owner prefers it.
- **Section background photos:** not yet replaceable in the admin.

---

## Prompt

You are a senior full-stack engineer and product designer. Build a back end (an admin panel and the content system behind it) for the edventure website in this repository. The owner is not a developer. They will use it to switch study destinations on and off, add new destinations, and change the site's text, stories and photos without editing code. It must look and feel like the website itself.

Work in phases (section 12). Stop for the owner's answers where section 13 says so. Commit each step on the working branch with a clear message. Never push to `main`, deploy, create hosting accounts or create access tokens without the owner's explicit go-ahead.

### 1. Read first

1. **Project rules:** `CLAUDE.md`. Every rule in it still applies. If this prompt and `CLAUDE.md` disagree, `CLAUDE.md` wins. Point out the conflict to the owner and ask before changing either.
2. **The owner's decisions and open questions:** `docs/PROJECT-CONTEXT.md`.
3. **What was built and how it was checked:** `README.md` and `TESTS.md`.
4. **Image slots, people scale and import:** `docs/image-prompts.md` §3, §6b, §6c and §11.
5. **The code itself:**
   - `index.html`
   - `styles.css`
   - `app.js`
   - `parallax.js`
   - `tools/import-images.py`
   - `build-preview.js`
   - `test-logic.js`

### 2. What the owner wants

1. **Destinations come and go.** Add a destination, pause it, bring it back, reorder destinations, and remove one for good, all from the admin.
2. **Each destination has switches for where it appears.** These are independent of each other:

   | Switch | What it controls |
   |---|---|
   | Live | Master switch. Off means the destination is hidden everywhere. |
   | Home hero | Its own scene in the scroll-driven hero. |
   | Destinations menu | The desktop mega menu and the phone menu. |
   | Compare | The Compare destinations picker. |
   | Planning tools | The destination choice in the study path finder, fund estimator, intake planner and the Compare tool dialog. |
   | Booking form | The destination choice in the consultation form. |
   | Destination page | Its own page. |

3. **Europe keeps its hero scene exactly as it is.**
   - Its landscape (day and night) and its student cut-out stay unchanged.
   - European countries the owner adds later (for example Germany or Ireland) sit **under Europe**. They never get a hero scene of their own. In the admin, their Home hero switch is replaced by a fixed note: "Shown through the Europe scene".
   - They can still have their own page, menu entry, Compare entry and so on. The Europe page lists every live European country.
4. **Every other destination gets its own hero scene,** with its own Home hero switch. The UK, Australia, New Zealand and Canada already have one. A new non-European destination gets one when its hero images are added.
5. **The site's text, stories, FAQs, contact settings and photos can be changed from the admin,** inside the brand rules (section 9).
6. **The admin matches the website's theme:** colours, type, shapes, route-line motifs, and light and dark modes (section 8).

### 3. What exists today

- **The site.** It is static with no build step: `index.html`, `styles.css`, `app.js`, `parallax.js`, `assets/`. Routes are hash-based: `#country/<key>`, `#europe` and `#europe-plan`. Hosting is not decided yet. The code is in a private GitHub repository.
- **Destination data is hard-coded in `app.js`:**
  - `D` holds uk, au, nz and ca: name, short name, menu question, intro, cities, currency, "ask before you apply", official link and label, visa text, and an optional checklist link.
  - `destFacts` holds typical course lengths and intakes.
  - `europeInfo` and `europeGuide` describe Europe.
  - `photoAlt`, `photoHead`, `photoLarge`, `leadPhoto` and `destPhotos` describe the photos.
  - **Europe is a special case.** The string `'europe'` appears in about fifteen places: `destStops`, `destRows` (menus), the Compare list `all`, the booking form's `destinations`, `countryOptions` in the tools, the stories code, `route()`, `document.title` and the image warm-up.
- **Hero markup is hand-written in `index.html`.**
  - There are five `<article class="destination-scene" data-destination="…">` scenes. Each has three layers: the landscape (with its grade), the title block and the student cut-out. One shared `.stage-shade` sits over them.
  - The first scene has `data-load="true"` and `fetchpriority="high"`. The others load in order (`loadInOrder` in `parallax.js`).
  - Per-scene CSS sets these values in `styles.css`:
    - `--scene-ph`, the colour placeholder sampled from the landscape. Europe also has a dark-theme value for its night landscape.
    - `--scene-mobile`, the phone focal point.
    - `--scene-accent`: `#E4F68A`, or `#FFB6BF` for warm scenes.
  - The intro animation is keyed to `[data-destination=uk]`.
  - `parallax.js` reads the scenes from the page, so it already works with any number of them (`--scene-intervals` = scenes − 1). The slide indicator (`#hero-rail`) has one dot per scene.
- **Settings are constants in `app.js`:**
  - `CONTACT` (booking form endpoint, WhatsApp or email)
  - `SHOW_SAMPLE_STORIES`, `stories` (real, consented) and `sampleStories`
  - `faqs` and `paths` (the Starting point tabs)
  - `toolInfo`, `qualifications` and `levels`
  - the document checklist items and the readiness questions
- **Images:**
  - `tools/import-images.py` turns PNG packs into WebP copies. It never touches hero images.
  - The owner's enhanced 2,000 px files are served as supplied (`-2000w.jpg`). Only the 960 px and 828 px copies are made from them.
  - Hero images are at most 2,048 px wide (1600w and 2048w copies).

### 4. Architecture

Use this architecture unless the owner chooses otherwise in section 13.

**Content as files in the repository, a small build script, and an admin app that edits the files.** The reasons:

- The site stays fast and static.
- Every change is versioned, so history and undo come free.
- There is no database or server to run.
- Hosting stays cheap.

A hosted CMS (Sanity, Strapi, Contentful, Decap and the like) was considered and is not recommended. Each would either cost money monthly or need a database to run, or its admin could not be made to match the brand. The site has fewer than twenty kinds of content.

1. **`content/` is the single source of truth.**
   - `content/site.json` holds settings, contact, section text, navigation and SEO.
   - `content/destinations/<key>.json` holds one file per destination, which keeps changes easy to read in history.
   - `content/stories.json`, `content/faq.json` and `content/tools.json` hold the remaining content.
   - `content/schema.json` describes every field: type, required or not, length limits and allowed values.
2. **`tools/build.js` (Node 20 or later, no npm packages)** validates the content against the schema and writes the generated parts of the site:
   - **The hero scenes in `index.html`,** between `<!-- build:hero -->` and `<!-- /build:hero -->` markers. The markup must be identical to today's. The first scene gets `data-load="true"` and `fetchpriority="high"`. The per-scene values (`--scene-ph`, `--scene-mobile`, `--scene-accent`) become inline custom properties on each `<article>`. The first scene must load with no script and no data request, as the hero performance rules in `CLAUDE.md` require.
   - **The site data,** embedded once in `index.html` as `<script type="application/json" id="site-data">` so there is no extra request. `app.js` reads it in place of its constants.
   - **The meta description,** which lists the live destinations, plus `sitemap.xml` and `robots.txt`. Leave `/admin` out of both.
   - **The generated files are committed.** That way the site still runs with `python3 -m http.server` and no build, as today.
   - **`node tools/build.js --check`** fails if the generated files are out of date or the content is invalid. Run it in the tests and before every publish.
3. **Images: extend `tools/import-images.py`.**
   - **Keep each uploaded file as supplied.** The large file is never re-compressed.
   - **Make the smaller responsive copies:**

     | Image set | Copies |
     |---|---|
     | Section photos | 960w |
     | Gallery | 828w |
     | Hero | 1600w and 2048w |

     Never enlarge an image.
   - **Sample the hero landscape's five-stop placeholder gradient,** in the same way as the existing `--scene-ph` values.
   - **Write hero files only for a destination that has none yet.** Overwriting an existing `scene-*` or `students-*` file needs the owner's recorded confirmation from the admin (section 9). Europe's hero files can never be overwritten from the admin.
4. **Admin app at `/admin/`.**
   - Build it in plain HTML, CSS and JavaScript like the site. If you use a library, keep it small and copy it into the repository; nothing loads from a CDN at runtime.
   - It talks to a small API through one of two adapters:
     - **Local adapter** (`node tools/admin-server.js`). It reads and writes the working copy, runs the build and the image tool, and serves a preview on localhost. Build and test everything with this first.
     - **Hosted adapter** (serverless functions on the chosen host). It reads the content from GitHub and saves drafts to a `content-drafts` branch. **Publish** merges the drafts into `main`, which only the owner role can do, and the host rebuilds the site on push.
5. **Recommended hosting** (the owner must confirm; section 13):
   - **Cloudflare Pages:** a free tier, fast in South Asia, and a preview address for every branch.
   - **Cloudflare Access** in front of `/admin*` and `/api/*`, with sign-in by a one-time email code for the owner and any named staff.
   - **Pages Functions** for the API, using a fine-grained GitHub token limited to this repository (contents read and write), stored as an encrypted secret.
   - **Alternative:** Netlify with Functions and password protection.

### 5. Content model

Write the schema first, then convert today's data into it with no change in wording. Field names below are a suggestion; the owner never sees them.

**Destination** (`content/destinations/<key>.json`):

```json
{
  "key": "uk",
  "kind": "country",
  "group": "standalone",
  "status": "live",
  "order": 1,
  "name": "United Kingdom",
  "short": "UK",
  "article": "the",
  "show": {"hero": true, "menu": true, "compare": true, "tools": true, "booking": true, "page": true},
  "menuQuestion": "A city campus or a university town?",
  "intro": "Compare course modules, assessment styles and travel costs before you decide where to apply. A course title is only the beginning.",
  "cities": ["London", "Manchester", "Birmingham", "Edinburgh"],
  "currency": {"code": "GBP", "label": "GBP"},
  "askBeforeApply": "Which modules are compulsory, and how is the course assessed?",
  "visa": "For the UK Student visa, ask your licensed student sponsor …",
  "official": [{"label": "UK Student visa", "url": "https://www.gov.uk/student-visa/documents-you-must-provide", "checkedOn": "2026-11-30"}],
  "checklistUrl": null,
  "facts": {
    "ug": {"text": "Usually 3 years, 4 in Scotland", "short": "3 years", "years": [3, 4]},
    "pg": {"text": "Usually 1 year", "short": "1 year", "years": [1, 1]},
    "intakes": {"text": "September, with some courses in January", "main": [9], "some": [1]},
    "checkedOn": "2026-11-30", "source": "https://…"
  },
  "hero": {
    "title": "United Kingdom", "cityLine": "London · United Kingdom",
    "summary": "Compare course modules, rent and travel before deciding between a city campus and a smaller university town.",
    "landscape": {"file": "scene-uk", "alt": "Westminster and the Houses of Parliament overlooking the Thames at sunset", "night": null, "placeholder": "linear-gradient(…)", "mobileFocus": 65},
    "students": {"file": "students-uk", "alt": "Two students in winter coats talking, one carrying books", "headShare": 0.167},
    "accent": "#FFB6BF",
    "secondary": {"type": "tool", "tool": "path"}
  },
  "pageHeader": null,
  "glance": {"light": null, "dark": null},
  "gallery": [{"id": "uk-1", "alt": "…", "head": 0.31, "large": "2000w.jpg"}],
  "seo": {"title": "Study in the United Kingdom | edventure", "description": "…"}
}
```

**The fields that need care:**

- **`key`**
  - 2 to 12 lowercase letters.
  - Locked after the first publish, because it is used in web addresses and file names.
  - In the admin it is called "Web address name".
- **`kind` and `group`**
  - Europe is `{"kind": "region", "group": "standalone"}`.
  - A European country is `{"kind": "country", "group": "europe"}`. It has no `hero`. Its optional `pageHeader` is a landscape for its own page header; without one, it uses Europe's landscape.
- **`status`**
  - `draft`: never shown to visitors.
  - `live`: shown wherever its switches allow.
  - `paused`: hidden from visitors with its content kept. A direct link to its page shows a short, honest note with links to the other destinations.
  - Removing a destination for good is a separate, confirmed action. The admin offers Pause first.
- **`order`** sets the order everywhere: hero scenes, menu, Compare, tools and booking form.
- **`official`** must be `https` and on an official government or EU domain (section 9). It records when it was last checked.
- **`facts`** are labelled on the site as typical patterns, as today. The owner enters them with a source. The admin never fills them in by itself.
- **`gallery`** holds three photos. The lead photo is chosen automatically: the one with the smallest head share, which is the widest framing, as `leadPhoto` does today.

**Site settings** (`content/site.json`):

- **Booking.** `contact` holds `endpoint`, `whatsapp` and `email`. Keep the form's honesty: until one is set, it says nothing was sent.
- **Stories.**
  - `showSampleStories` is on by default and appears on the "Before launch" list.
  - Real stories need the student's own words, a `consent` date, and optionally their own cut-out photo, shown at most 260 px tall. A story without a consent date can't be saved as live.
  - Sample stories keep their labels and can't be edited to look real.
- **Home sections.**
  - Each section's eyebrow, heading (with its accent part) and lede are editable.
  - Starting point tabs, How it works steps, the For parents questions, FAQs and the planning-tool lists are editable.
  - Show or hide: Student stories, For parents and FAQ can be hidden. The hero, Why edventure, How it works and Book a consultation cannot.
- **Navigation and footer.** Labels are editable. The footer's legal name is locked: "Edventure (PVT) Ltd".
- **Section photos.**
  - Each slot (light and dark) can be replaced. Every replacement goes through the photo checks in section 9.
  - Fade lengths, the fade curve and focal positions stay in the code. They are the owner's decisions and are not editable.
- **SEO.** The site title and description, and a social sharing image.

### 6. Front-end changes (Phase 1, no visible change)

1. Move every constant listed in section 3 into `content/`. `app.js` reads `#site-data`.
2. **Remove every `'europe'` special case.**
   - Europe becomes a destination record of kind `region`.
   - Use `#country/<key>` for every destination. Keep `#europe` and `#europe-plan` working.
   - `document.title` comes from `seo.title`, so the UK's "the" lives in content, not in code.
3. **Generate the hero scenes** from content (section 4).
   - Key the intro animation to the first scene, not `uk`.
   - Hero order: live standalone destinations with Home hero on, in `order`, with Europe in its own place in that order.
4. **Make the menus, Compare, the destination switcher, the tools, the booking form, the stories filter, the footer links and the meta description** all list the live destinations whose switch is on, in order.
5. **Hidden and paused destinations disappear everywhere.**
   - A story about a paused destination stays, but without its "Explore" link.
   - A direct link shows the honest note from section 5.
6. **Prove nothing changed.**
   - Screenshot the home page and every destination page at 1440 × 900 and 390 × 844, light and dark, before and after.
   - The images must match pixel for pixel, or every difference must be explained.
   - Run every check in section 11.

### 7. Front-end changes for more destinations (Phase 2)

1. **Hero with 1 to 7 scenes.** Keep every hero performance rule in `CLAUDE.md`: three layers per scene, one shared shade, `transform` and `opacity` only, scenes loaded in order. Test 1, 5 and 7 scenes in all three `parallax.js` modes.
   - The slide indicator keeps the owner's design: 5 px dots on a faint hairline, 24 px per dot for touch, no labels.
   - Check that the rail (up to 168 px tall with seven dots) clears the title and buttons at all 23 screen sizes, including phones held sideways.
2. **Route pickers with 2 to 12 stops** (Compare and the destination switcher).
   - Up to six stops fit on one line as today.
   - With more, design a version that keeps 44 px targets and the route-line look: for example, a route that scrolls sideways with snap points and edge fades, or European countries folded under a Europe node that opens a short branch.
   - Show both designs to the owner before building.
   - Compare keeps working with any two destinations, including two European countries.
3. **Destinations menu with 2 to 12 cards.** The Europe card lists its live countries as small links. The phone menu follows.
4. **A new destination's page** uses the same `renderDestination` layout. European countries' pages say they are in Europe and link back to the Europe page.
5. **Assets per destination:**
   - **Hero, standalone destinations only:**
     - `scene-<key>-1600w.webp` and `-2048w.webp`, plus an optional `scene-<key>-night-…` for the dark theme
     - `students-<key>.webp` (1296 px) and `students-<key>-1536w.webp`
   - **Every destination:**
     - `dest-<key>-light` and `dest-<key>-dark`
     - `lf-<key>-1` to `lf-<key>-3`
   - **European countries, optional:** `page-<key>`.

   File sizes and framing are in `docs/image-prompts.md` §6c.

### 8. Admin design: match the website

**Look**

- **Use the site's own design tokens.** Import or copy the `:root` and `[data-theme=dark]` variables from `styles.css`; never invent new colours:
  - Crimson `#E7474B`, Deep Red `#C92F3C`, Lime `#B8D856` and light lime `#E4F68A`, Slate `#252B31`
  - page and inset tones: light `#FAFAF6` / `#EFF2ED`, dark `#14181C` / `#1B2025`
  - lines, radii (24 px panels, 16 px cards, round controls) and shadows
- **Type:** Sora 600 to 700 for headings and DM Sans for body, as on the site.
- **Light and dark mode** use the same sun-and-moon switch as the site. The admin follows the system setting on first visit and remembers the choice.
- **Use route-line motifs throughout:**
  - **Side navigation:** a vertical route with a node per screen. The current screen is a filled crimson node; the others are outlined.
  - **Destinations list:** the destinations sit on a route line in their order. A filled node means live, an outlined node paused, a dashed node draft. European countries hang off the Europe node on a short branch line.
  - **Add-destination wizard:** its steps sit on the dashed, numbered route from How it works.
- **Reuse the site's components:** `.button`, `.pill` (with `aria-pressed`), `.chip`, text links, cards and panels, and the focus style.
  - White text only on Deep Red, never on Crimson.
  - Lime marks live or OK states, with slate text on it.
- **Cards never get a coloured stripe on one edge.** Show status with dots, nodes and marks.
- **Leave generous space.** The owner found the Compare section too packed in v1.17: at least 16 px between controls and 24 px inside cards. Keep one main action per screen.

**Words**

- Use plain words, never developer words:
  - "Web address name", not "slug"
  - "Publish", not "deploy"
  - "Version history", not "commits"
  - "Photo", not "asset"
- The brand name is always lowercase "edventure".

**Switches**

- Each switch is at least 44 × 24 px, with its label and a visible "On" or "Off" text, so the state never depends on colour alone.
- A switch that can't be turned on yet is disabled with its reason beside it, for example: "Home hero needs a landscape and a student cut-out. Add photos."

**Accessibility**

- Meet WCAG 2.2 AA: contrast, a visible focus ring, targets of at least 24 px (44 px preferred), labelled fields, and error messages tied to their field.
- Every action works with the keyboard. Drag-to-reorder also has "Move up" and "Move down" buttons.
- Respect `prefers-reduced-motion`.

**Responsive**

- The admin works from 320 px to 2560 px wide. The owner may use it on a phone.

**Safety**

- Deleting, replacing a hero image, or switching off the Europe scene asks for confirmation.
- Every one of these can be undone from Version history.

### 9. Checks before saving and publishing

**Block publishing** when any of these fail, and say why in plain words with a link to the field.

**Brand and honesty**

- **The brand name.** "edventure" is lowercase everywhere. "Edventure (PVT) Ltd" appears exactly, and only in the footer.
- **Claims.** Flag claims about admissions, scholarships, partners, results or fees that are not verified, and words such as:
  - "guaranteed", "100%", "best", "#1", "top-ranked"
  - "partner" or "partnered", "approval rate", "success rate"
  - any number about results

  The editor either adds a source the owner has verified or rewrites the text.
- **Images and AI.** No text anywhere (alt text, captions, docs) says or implies an image is AI-generated.
- **Stories.** Real stories need a consent date. Sample stories keep their labels.
- **Official links.**
  - Visa, study permit and work-rights links must be `https` addresses on an official government or EU domain.
  - Start with the domains in use: `gov.uk`, `homeaffairs.gov.au`, `immigration.govt.nz`, `canada.ca`, `europa.eu`.
  - Adding a domain for a new country is an owner-only action that records who checked it and when.
  - Show a warning when a link has not been checked for 12 months.

**Photos**

- **Hero landscape:** 16:9, at least 2,048 px wide, no people needed. The build serves it at 2,048 px or less.
- **Hero cut-out:**
  - a transparent PNG or WebP, 3:2, at least 1,536 px wide
  - figures fully opaque inside (alpha 245 or more becomes 255, as done in v1.7)
  - head share close to the hero standard: 0.155 to 0.18 of the image width. Outside that range is a warning with a preview.
- **Section, glance and gallery photos:**
  - at least 2,000 px wide (a warning below that)
  - correct ratio (3:2 for glance photos, 16:9 for the gallery)
  - alt text required, 150 characters or fewer
- **People scale.** No photo may show people larger than the hero does. The admin gives a measuring tool: drag one line to the top of the tallest person's hair and one to their chin. It stores the head share and blocks a photo that the page would have to draw larger than the hero's people.
- **Slot composition.** Some slots need a particular layout, for example the For parents family on the left, or the calm left side of the glance photos. Show the slot's layout guide beside the upload, and a side-by-side preview with the fades applied before saving.
- **Supplied files are never re-compressed.**

**Hero**

- Between 1 and 7 scenes. Every scene has its landscape, cut-out and alt texts.
- Replacing the images of an existing scene needs the owner to type the destination's name to confirm. The old files stay in Version history.
- Europe's scene images are locked. The Europe scene can be switched off only after a warning.

**Structure**

- Keys are unique.
- Compare needs at least two destinations, or the section hides itself.
- A destination with its page off can't be in the menu.
- Facts older than 12 months get a warning.
- `node tools/build.js --check` and `node test-logic.js` pass.

### 10. Saving, preview, publishing and history

- **Save.** Saving makes a draft; visitors see nothing yet.
- **Preview.** Preview opens the real site built from the draft, in a new tab (the host's branch preview) or inside the admin. Widths: desktop, tablet and phone. Light and dark.
- **Publish** (owner only):
  1. Runs every check.
  2. Shows a plain-language summary, for example: "Germany: now live, in the menu and Compare. Home hero: unchanged. 3 new photos."
  3. Merges the drafts into `main`, and the host rebuilds.
- **Version history.** Every publish is listed with who, when and the summary. "Restore this version" makes a new draft that puts it back.
- **Two editors at once.** If the content changed since an editor opened it, show what changed and let them reload or keep their version. Never overwrite silently.

### 11. Security, privacy and quality

**Security**

- **Access.**
  - The admin and its API sit behind sign-in.
  - `/admin` is marked `noindex` and never linked from the public site.
  - Use a Content Security Policy, CSRF protection and rate limits.
- **Secrets.**
  - Tokens stay on the server as secrets, limited to this one repository.
  - No secret ever goes into the repository or the browser.
- **Uploads.** Check the real file type, allow a maximum of 25 MB, and allow no SVG. Text fields are escaped. Only bold, italics and `https` links are allowed, and links get `rel="noopener noreferrer"`.

**Privacy**

- The admin stores only editors' sign-in emails and an audit log of who changed what.
- Booking requests are never stored by the admin; they go where `contact` says.
- Consent records for stories are kept but never published.

**Checks to run after every phase**

1. `node test-logic.js`, extended with tests for:
   - schema validation
   - the build being repeatable (two runs give identical output)
   - every switch (a paused or switched-off destination is absent from the hero, menus, Compare, the tools, the booking form, the footer, the meta description and the sitemap)
2. The home page and every destination page at 23 screen sizes, from 320 × 568 to 2560 × 1440, plus phones held sideways. Check for no sideways scrolling, no clipped text, no controls under 24 px and no text under 12 px.
3. **Hero.**
   - Compositor, script-fallback and static modes.
   - Smoothness at 2× pixel density with a 4× CPU slowdown, in alternating runs against v1.17. A pass through 5 scenes must be no worse, and 7 scenes no worse per scene.
   - The first scene still loads alone, then the rest in order.
4. **Contrast.** Measure every text box over a photo pixel by pixel, in both themes, and the whole admin in both themes. Everything must be AA.
5. **Admin.**
   - The whole "add a destination, preview, publish" flow done with the keyboard only.
   - Reduced motion.
   - A screen reader pass on the switch matrix.

### 12. Phases and what "done" means

1. **Content and front end** (section 6). Done when nothing on the site changes visibly and every check passes.
2. **Build and switches** (section 7). Done when:
   - a test destination added by editing its file behaves correctly with every combination of switches;
   - a test European country appears under Europe and never in the hero;
   - the hero runs smoothly with 1, 5 and 7 scenes.

   Remove the test data afterwards.
3. **Admin with the local adapter** (sections 8 to 10).
   - Done when the owner can add, pause, reorder and remove a destination, switch each placement, edit text, add a consented story, replace a photo with every check, preview and "publish" locally.
   - Show the owner screenshots of every screen in light and dark, on desktop and phone, before Phase 4.
4. **Hosting, sign-in, drafts, preview and publishing.** Do this only after the owner answers section 13.
5. **Documentation.**
   - Update `CLAUDE.md` with the new rules: content lives in `content/`; run the build; one hero dot per scene; European countries under Europe.
   - Update `docs/PROJECT-CONTEXT.md`, `README.md` and `TESTS.md`.
   - Write `docs/admin-guide.md` for the owner in plain language, with screenshots.

Deliver each phase as complete files or a zip, with a list of what changed and what was checked in the browser.

### 13. Ask the owner before Phase 4

Suggest a default for each:

1. **Hosting and domain.** Suggested: Cloudflare Pages on the owner's domain.
2. **Who signs in.** The owner only, or named staff? Suggested: the owner as publisher, staff as editors who can save drafts but not publish.
3. **How they sign in.** Suggested: a one-time code by email (Cloudflare Access). Alternatives: Google or GitHub.
4. **European countries in Compare.** Should they be compared one by one, or only as "Europe"? Suggested: one by one, for each country whose Compare switch is on.
5. **A paused destination's page.** Should it show the honest note, or go back to the home page? Suggested: the note.
6. **Which destinations are planned next,** so they can be used as real test cases.
