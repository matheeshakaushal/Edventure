# edventure website

Static site: `index.html`, `styles.css`, `app.js` (sections, tools, routing), `parallax.js` (scroll-driven hero), `assets/`. Since v1.18 the content (destinations, section text, FAQs, stories, settings) lives in `content/` and `node tools/build.js` writes it into `index.html`. The build needs no npm packages, and its output is committed, so the site still runs with no build step. The owner edits content in the admin (`admin/`, served by `tools/admin-server.js`).

Project memory: `docs/PROJECT-CONTEXT.md` holds the owner's decisions, open questions and image notes. Read it at the start of a session and update it when something is decided.

## The two previews on claude.ai (owner's rule, decision 37)

- **End every reply to the owner with both links** (owner: "Always give back end and front end links at each chat end"):
  - Front end, the website preview: https://claude.ai/artifact/91fubvHv9jtaAmLEyqMNjy
  - Back end, the admin demo: https://claude.ai/artifact/9eCamjvNiMPB8jMLgybn5P
- Updating them still needs the owner's yes ("ask before publishing anywhere").
- A published preview holds at most 511 files, and the site needs about 680. The photos added in decision 36 (304 files) live in each preview's photo store, and `edv-asset-map.js` (preview only, never the site) looks them up by path. `tools/preview-store/` holds the script (`asset-map.py`) and each preview's lookup (`site.json`, `demo.json`); `tools/demo/preview-loader.js` passes the lookup into the demo's site preview (`EDV_ASSET_MAP`).
  - Website preview: publish a copy of `index.html` with `<script src="edv-asset-map.js"></script>` before `app.js`, to the preview's URL, with `edv-asset-map.js`.
  - Demo: after `node tools/demo.js`, write `demo/edv-asset-map.js` and add the same script tag before `tools/content-rules.js` in `demo/index.html` and `demo/preview.html`.
  - A photo added to the site later: upload it to both photo stores and add it to both lookups.

## Commands

- Serve: `python3 -m http.server 8765`, then open http://localhost:8765
- Logic tests: `node test-logic.js`
- Build content into the site: `node tools/build.js` (writes `index.html`, `guides.json` and `privacy.html`; `--check` fails on errors or out-of-date output; run it before committing)
- Admin (local): `node tools/admin-server.js`, then open http://localhost:8790/admin/ (the site preview is at http://localhost:8790/)
- Deploy folder for the host: `node tools/dist.js` (writes `dist/`, not committed; fails if `index.html` is out of date with `content/`)
- Standalone preview: `node build-preview.js out.html` (not committed)
- Install photos sent in one go as the built-in photos: `node tools/install-photos.js <folder> [--heads=heads.json] [--enlarge] [--dry-run]`. Slots come from the file names (`lf-us-1`, `dest-de-light`, `scene-jp`, `scene-jp-night`, `students-jp`, `page-de`, `page-de-night`). It uses the admin's checks and files (`tools/images.py`) and updates `content/destinations/` as the admin does. It crops 3:2 photos to 16:9 around the middle, enlarges only with `--enlarge`, and never replaces existing hero images (only with `--replace-hero=<key>`, when the owner asks). Give measured head sizes in `heads.json`; unmeasured photos are listed. Then run `node tools/build.js --check`.
- Import an image pack: `python3 -I tools/import-images.py <pack folder>` (PNG files named by slot, see `docs/image-prompts.md` §11). It never touches hero images.
- Photo prompts for ChatGPT: `python3 -I tools/photo-prompts/build.py . <page.html>` writes `docs/image-prompts-chatgpt.md` and the copy-and-paste page (republish it to its claude.ai page; the URL is in the script). Destination section photos (v1.22): `docs/image-prompts-destination-sections.md`.
- Share cards (Open Graph, 1200 × 630): `node tools/share-cards.js [key ...]` writes `assets/og/<key>.jpg` and `assets/og/edventure.jpg` (needs Playwright). Run it after adding a destination, changing a landscape or the logo.
- Logo (v1.23): `node tools/logo.js <logo.svg>` installs a logo file everywhere (the inline logo in `tools/site-build.js`, `--logo-ar`, `assets/logo/`: black and white SVGs, the two marks as the tab icon, a 1,200 px PNG for search engines). Then run `node tools/build.js` and `node tools/share-cards.js`.
- Typical weather (v1.23): `NODE_USE_ENV_PROXY=1 node tools/climate.js [key ...]` fetches NASA POWER's long-term monthly averages for Colombo and each destination's city (`geo`) into `climate`. Run it after changing a destination's city. Needs power.larc.nasa.gov.

## Brand rules (edventure Brand Guidelines 2.0)

- Always write the brand name in lowercase: "edventure". The one exception is the legal company name, written exactly "Edventure (PVT) Ltd" (footer).
- **The logo (v1.23, decision 38)** is the owner's: one inline SVG symbol (`#edv-logo`, written by `build:logo` from `LOGO` in `tools/site-build.js`) wherever the name is shown as a mark: header, footer, page loader, privacy notice, 404, admin, share cards. Its lettering is `currentColor` (`--logo-ink`: black in light theme, white in dark theme, over the hero and in the loader); the lime and red marks keep their supplied colours. Never recolour, stretch or redraw it; its link carries the words ("edventure home"). The current file was traced from the owner's PNG; install the designer's SVG with `node tools/logo.js` when it arrives.
- Colours: Crimson #E7474B, Lime #B8D856, Slate #252B31. Put white text on Deep Red #C92F3C, never on Crimson.
- Type: Sora 600–700 for headings, DM Sans for body.
- Meet WCAG 2.2 AA contrast and keyboard access. Respect `prefers-reduced-motion`.
- Use route-line motifs (lines and nodes) for decoration.
- Photos use the two brand styles: Lime Fusion (daylight, light theme and the destination gallery `assets/lf-*`) and Crimson × Midnight (evening, dark theme).
- Night versions (decision 39): every hero landscape and European page header has one (`scene-<key>-night`, `page-<key>-night`), shown in the dark theme; keep each in its day photo's framing.
- Hero images change only when the owner asks. Landscapes (`assets/scene-*`) are the v1.3 set. Student cut-outs (`assets/students-*`) were replaced in v1.7 at the owner's request; the v1.3 cut-outs are in git history (commit `752774f`) if the owner asks to revert. Otherwise never change, regrade, re-export or replace hero images.
- Section backgrounds (`assets/bg/`, each with a `-960w` copy for phones) are full-bleed photos that fade into the section colour (`--bg`) on a nine-stop cosine curve (`--k0`…`--k8`; never a short or few-stop fade). On desktop they span the full section height wherever the people scale allows (`.bleed-people`: `--my` places a shorter photo); keep the fades static, with no masks on moving layers (a moving mask measurably slowed scrolling). Light theme slots use Lime Fusion, dark theme slots use Crimson × Midnight; Book a consultation has one of each (`book-light`, `book`) and switches to dark text on a light wash in light theme. Theme-specific pictures use `<source data-dark media="not all">`, switched in `setTheme`. Their `sizes` must give the width the photo is actually drawn at (it is cropped to cover and overscanned for parallax, so often 120 to 400vw), or browsers fetch the small copy and the photo looks soft. Keep supplied files as supplied; never re-compress them (the owner's enhanced 2,000 px photos are served as their own JPEGs, `<slot>-2000w.jpg` and `lf-<x>-<n>-2000w.jpg`, named in each destination's `gallery` in `content/destinations/<key>.json`; only the 960 px and 828 px copies are made from them). Fade lengths (v1.15, owner: "a bit longer, more natural"): side fades 68%, with top and bottom fades set per section; do not shorten them. Keep text on the solid part of a fade or on a card. Prompts for every slot are in `docs/image-prompts.md`.
- A replacement photo must keep the slot's composition: in For parents the family sits on the left (the right of the photo fades under the text). A reframed dark family photo was not used in v1.15 for this reason.
- Compare destinations uses no destination photos or faded image backgrounds.
- Student stories has a background with no people (`stories-light`, `stories-dark`: the map, thread, tea and notebook) at the top right; its heading, lede and sample note stay on the calm left, and only cards overlap the photo.
- Cards never get a one-sided coloured edge line (a stripe on one edge). Put colour in dots, nodes and marks.
- People scale (owner decision, v1.6): the hero cut-outs are the standard (`--head-k`, a head as a share of the cut-out's width: .167 for the v1.7 cut-outs). The cut-outs are drawn at `--people-w`, which the owner enlarged by 12% in v1.12 (desktop `min(115.92vw,121.07svh,1133px,112vw)`, phones `min(799px,112vw)`); section and gallery photos follow it, so they may show people up to that size. Since v1.24 (decision 43) the hero itself is drawn at `--hero-people-w`, so every screen looks like a normal laptop screen: `min(121.07svh,112vw,1536px)` (heads about a third of the way down; never wider than the 1,536 px file), on wide screens (aspect 17:10 or wider, over 520 px tall) `min(140svh,112vw,1536px)`, framed closer so heads stay about 36% down; and on upright screens `min(150vw,1536px)` (the widest that keeps both faces in view). The people always stand on the bottom edge (on upright phones at least 40 px past it, more than the scroll and pointer motion can lift them). Keep the cut-outs' `sizes` in step with it. No photo shows people larger than the hero does. A section photo with people sets `--head` (head height as a share of the photo's height, per theme) on its section; gallery photos set theirs as `head` in their destination's `gallery` (content/), which also picks each destination's lead photo (the smallest head, the widest framing). The admin measures every new photo with people when it is added. Measure again whenever a photo or cut-out is replaced.
- Keep the hero slide indicator simple, minimal and small. Since v1.24 (decision 43, owner: "I don't like the dot dot indicator") it has no dots: one faint vertical hairline at the right edge of the hero (`#hero-rail`), and the current scene is a short white line on it that fades along to the next. Each scene (13 today: every destination outside Europe, owner decision 31; at most 16) keeps an invisible 24 px button on the line for touch, mouse and keyboard. No lime, no glow. No second indicator, no labels, no glow, no progress bar in the nav. The self-playing hero adds one pause button under the dots (a 24 px target with a small line icon), because anything that moves by itself must be pausable (WCAG 2.2.2).
- Make no claims about admissions, scholarships, partners, results or fees that are not verified. Visa and work-rights content links to official government pages.
- Do not label or describe any image as AI-generated, in the site or in the docs.
- Never invent testimonials, statistics or ratings. `real` in `content/stories.json` holds only real stories the student agreed to share, in their own words, each with its `consent` date (a story without one is not shown). Until the first one arrives, the Student stories section says plainly that stories are on their way. A story's photo is the student's own, used with permission; never a generated face.
- A story photo is the student's own head-and-shoulders cut-out (background removed), shown in the arch beside their words and at most 260 px tall, so a head stays well under the hero's people scale. Never a generated face.
- Sample stories (`samples` in `content/stories.json`, owner decision v1.10) preview the section. Keep them labelled on the page (the note above the list, the "Sample story" tag on each story and "Sample" in each list entry). Names are common first names only, never a real person's full name; no real university is named, no outcome is claimed, and they show initials instead of photos. They show only while there is no real story and `showSamples` is true. Never remove the labels or present them as real; switch them off (`showSamples: false`, or Student stories in the admin) before the site goes public.

## Destination pages

`renderDestination(k)` in `app.js` builds every destination page (v1.16; from content since v1.18) from the home page's parts: the destination's hero landscape (static, with the hero grade; the hero image itself is unchanged), an "At a glance" photo section (the Why edventure layout, people scale via `--head`), the How it works route (four steps), a campus-life mosaic (the large tile at most 520 px tall so people stay at the hero's scale), official sources on route-node cards (showing the official domain) and a booking panel. Facts come from the destination's file in `content/destinations/`, labelled as typical patterns; no new claims. The "At a glance" photo uses its `glance` photos when both are supplied (slots `dest-<k>-light/dark`, `docs/image-prompts.md` §6b), otherwise the lead gallery photo, otherwise its landscape. With its own photos (`.own-glance`), the photo is never drawn taller than its box's width allows, so the 3:2 photo is not cropped at the sides and both people stay in frame (decision 30). A destination switched on before its photos arrive (v1.20) shows route lines and nodes instead (`routeArt` in `app.js`): in its page header on Slate, beside At a glance, and as its menu thumbnail. Never a stock or placeholder photo. Europe lists its live countries; a European country's page links back to Europe and, without a page header photo of its own, uses Europe's landscape. Text over the hero sits on the grade (deeper on phones) and the journey line on a dark pill, for contrast.

The route-line destination switcher under the header was removed in v1.22 (owner's request); `destSwitch` now serves only the page for a destination we no longer cover.

**The hero line (v1.23, decision 38).** Under the destination's name, the line from Sri Lanka to the destination keeps the v1.22 design; only the line changed: a plain thin white line (no gradient), the distance from Colombo to the destination's city in the middle (`kmBetween`, rounded to 10 km) and the weather at both ends (a small line icon and the temperature; both ends or neither). The weather is this month's typical weather from `climate` (NASA POWER), and on the host the weather now (`liveWeather` in `app.js`, `functions/api/weather.js`: MET Norway, CC BY 4.0, cached 30 minutes per place, refreshed every 30 minutes while the page is open; MET Norway gets only a city's coordinates). Credits (with the CC BY 4.0 licence) are in the privacy notice, linked from every page's footer (the owner removed the footer credit line, decision 50). A region (Europe) has no `geo`, so its line shows neither. A screen reader hears one sentence with the distance and both weathers. Keep it minimal: no gradient, no glow, no extra colour.

**Section photos (v1.22, decision 34).** Two optional photo pairs per destination, in the home page's layouts: `life` (slots `life-<k>-light/dark`: a still life with no people behind the Student guide, laid out like Student stories) and `family` (slots `family-<k>-light/dark`: a Sri Lankan family on the left of For parents and guardians, measured with `head` like At a glance). Both themes or neither (checked). They go through the same photo tools (`tools/images.py`, `admin/images.js`, `tools/install-photos.js`) into `assets/dest/`. Prompts: `docs/image-prompts-destination-sections.md`. A destination's two family photos share one framing, so `.dest-family .parents-bleed` keeps one crop for both themes (the home page's For parents photos are framed differently and have one crop each). All 31 destinations have them since decision 36.

**Student guide (v1.21, decision 33).** Each destination's `guide` (in its content file, edited on the admin's Student guide tab) adds three parts to its page, in the home page's components:
- **Student guide**, after the route: up to eight topic cards (`.promise` cards; `GUIDE_TOPICS` in `app.js` and `content-rules.js`), each with its official pages beside it by link kind (visa, guides, work, after, rules, health).
- **For parents and guardians**, after the official requirements: the For parents answers (`.concerns`), on the recognised-provider register, under-18s, the emergency number, the time difference to Colombo (worked out on the page from `timeZone`, with summer time) and paying fees.
- **Questions**, with the FAQ's accordion.

Rules:
- The guides are built into `guides.json`, never into `index.html`. It is fetched when a destination page opens or a link to one is pointed at; the page draws first and fills `#guide-topics` and `#guide-family` when it arrives. The demo writes the drafts' guides into its preview (`window.EDV_GUIDES`).
- Typical patterns only, with no fees, promises or scholarship claims.
- Work and after-study text needs an official link of kind `work`, `after` or `rules` (checked); without a confirmed official page, leave the card out.
- Research never fills `guide.checkedOn`; unchecked guides are listed "to check".

## Content, destinations and the admin (v1.18)

- `content/` is the single source of truth: one file per destination in `content/destinations/`, plus `site.json` (contact, search, section text, Starting point, How it works, For parents, official domains), `faq.json`, `tools.json` and `stories.json`. `content/schema.json` describes every field. Change content there or in the admin, then run `node tools/build.js`. Never edit the generated parts of `index.html` by hand: the hero scenes (`build:hero`), `#site-data` (`build:data`), the footer's destination links, the meta description, section text (`data-c`) and switched-off sections (`data-c-off`).
- `tools/content-rules.js` holds every check, shared by the build and the admin. Levels: `fatal` stops the build, `error` blocks publishing, `warning` is advice. It enforces the rules in this file: the lowercase brand name, no unverified claims (questions about guarantees are advice and pass), no mention of AI-generated images, official domains for visa links, consent dates on real stories, labelled samples, people scale, Europe's locked hero and the switch rules below. Add a check there when the owner adds a rule.
- **Destinations come and go (owner decision, v1.17).** Status is `draft` (never shown), `live` or `paused` (hidden everywhere; a direct link shows an honest note and the destinations we cover). Each has switches: `hero`, `menu`, `compare`, `tools`, `booking` and `page`. The order is the same everywhere.
- **Europe keeps its hero scene as it is**, and its hero images are locked: `content-rules.js` blocks changes and `tools/images.py` refuses to write them. European countries (`group: "europe"`) sit under Europe: they are listed on the Europe menu card, the phone menu and the Europe page, they follow Europe in every list, and they never get a hero scene. Every other destination gets its own hero scene once it has a landscape and a cut-out, with its own Home hero switch. The hero shows 1 to 16 scenes (13 today, decision 31); the phone rail takes its length from `--rail-n`.
- **Rules between switches:** a hero scene and a menu entry need the destination's page. Planning tools need a three-letter currency code. Compare needs course lengths and intakes. A page without a landscape is allowed since v1.20 (route-line header); adding one is advice.
- **Drafts and checks (v1.20).** Problems in a draft or paused destination are marked `beforeLive`: shown as "before it goes live", not blocking publishing, and blocking once it is live.
  - Official links (`official[].checkedOn`) and typical facts (`facts.checkedOn`) carry the date the owner checked them. Research never fills these dates. Unchecked ones are marked `toCheck`. They don't block publishing; they are listed to check before the site goes public, in each destination's checklist, the "To check" filter and the Overview. The owner switched the 26 researched destinations live unchecked (decision 27).
  - `notes` is the owner's private note on a destination, never shown on the site.
- **Researched destinations (v1.20).** Twenty-six were added from research (decisions 26 and 27) and are live. Keep their visa text pointing to the official pages, with no promises. Every destination's student guide (v1.21) was researched the same way and starts unchecked.
- **Many destinations.** The Destinations menu (decision 47) lists names on route nodes, Europe's countries in their own column, and one photo, full height down to the separator, with the name and full description on a gradient at its foot, for the destination pointed at or focused (hidden under 1,180 px; decision 48: portrait photos of a student at each landmark, `docs/image-prompts-menu.md`). Decision 49: the fade takes the theme's panel colour, and one small line at its foot gives the weather (typical this month, live on the host) and the time now in the destination's city with the gap to Sri Lanka, kept up to date while the menu is open (`megaMeta` and `megaFetch` in `app.js`; the time zone is `geo.tz` in the site data; nothing is fetched until the menu is used). A region shows neither. Keep it simple: no cards, no cut-off text. The footer's destination list has two columns when long (`.foot-cols`, v1.23). The footer names European countries only through the Europe page. The meta description names five destinations and counts the rest.
- **Photos** go through `tools/images.py`, which the admin calls:
  - Supplied JPEG and WebP files are kept as supplied; PNG photos are converted once to WebP at quality 90.
  - Smaller copies are made from them and are never enlarged.
  - Hero images are at most 2,048 px wide. Existing hero images are overwritten only after the owner types the destination's name.
  - Cut-outs must be transparent, 3:2 and fully opaque inside.

  Prompts for a new destination's photos: `docs/image-prompts.md` §6c.
- **The admin** (`admin/`) is built on `styles.css` (the site's tokens, buttons, pills, fields, dialogs and theme switch) plus `admin/admin.css`. It uses plain words: no "slug", "deploy" or "commit".
  - **For a beginner (owner's request, v1.20).** Every screen has step-by-step help (`HELP` in `admin.js`), open until dismissed. Each destination opens on its Checklist: needed and optional items, a Switch live button and the owner's notes. Destinations has filters and a search. When you add a screen or a step, add its help.
  - **Icons** are line icons in the site's style (`ICON` in `admin.js`: 24 px grid, 1.7 px stroke, round ends), always beside words, never instead of them.
  - **Organized and convenient (owner's request, v1.20).** The menu is grouped (`NAV_GROUPS`). A find box (`/`) reaches destinations, screens, sections and FAQ questions. Breadcrumbs show the way back inside a destination or the home page. Ctrl/⌘+S saves. Switches on the Destinations list can be undone. Europe's countries fold under Europe there.
  - **The Photos screen** shows every destination's slots as a contact sheet (`photoSlots`) and adds many photos at once (`bulkAdd`, `bulkPlace`). Files named after their slot (`lf-us-1`, `scene-us`, `dest-us-light`, `students-us`, `page-de`) go to their place; others wait in a tray. Each photo goes through the same upload, checks and measuring as a single photo (`placePhoto`), and each destination is saved as one draft.
  - **Where each photo goes (owner's request, decision 29).** Every slot says where it shows (`shownAt`). `pageMini` draws a destination's page, home hero scene and menu card with its photos in place, lighting a place when its slot is pointed at or focused. `whereMap` puts a small map beside each slot on a destination's Photos and Hero scene tabs. `zonesOf` is the one map from slots to places: keep it in step with `renderDestination` and the menu in `app.js` (lead photo, At a glance fallback, Europe's landscape).
  - Saving makes a draft; Publish runs every check and records a version (locally: a git commit, never a push). Version history can put any version back as a draft.
- **The admin online (v1.19; owner decision: only the owner signs in, with GitHub).** Setup steps for the owner: `docs/hosting-setup.md`. Hosting is Cloudflare Pages: build command `node tools/dist.js`, output folder `dist/`, with only the public files and the `_headers` and `_routes.json` files.
  - **Sign-in** runs in `functions/api/` (Pages Functions), with `edge/session.js` shared between them.
    - A GitHub App installed only on this repository, with Contents read and write.
    - Only `ADMIN_GITHUB_LOGIN` is let in, and only with push access to the repository.
    - The token lives in an AES-GCM-encrypted, HttpOnly, Secure, SameSite=Strict cookie for 8 hours, and never reaches the browser.
  - **The repository guard.** `functions/api/gh/` is the admin's only way to GitHub. It allows only `repos/<GITHUB_REPO>/…` (checked on the final address; escaped parts such as `%2e%2e` are refused), and changes only with the `X-Edv-Admin` header and a same-site Origin. Never widen it.
  - **Host headers** (`tools/dist.js`, decision 46): HSTS; only the site, its own Pages project (`CF_PAGES_URL` at build time) and its web address may frame it; the admin's CSP names the same hosts.
  - **`admin/hosted.js`** answers the same requests as `tools/admin-server.js`, through the Git Data API:
    - Drafts are commits on `content-drafts`, with `index.html` rebuilt by `tools/site-build.js` (shared with `tools/build.js`).
    - Publishing is one commit on `main`: the drafts' content and new photos, plus `index.html` rebuilt from `main`'s own.
    - The drafts branch catches up when `main` gets new site code.
  - **Photos online** go through `admin/images.js`, the browser version of `tools/images.py`, with the same rules. Change both together.
  - **Ask in the page, never with `confirm()`.** Questions such as "Throw away the drafts?" or "Leave without saving?" use the admin's own dialog (`ask()` in `admin.js`), because some hosts and sandboxes ignore `confirm()`. The settings screen's address is `#site-settings`, since some hosts reserve `#settings`.
  - **The demo** (`node tools/demo.js` builds `demo/`, not committed; the code is in `tools/demo/`) is the whole admin working in the browser only, for the owner to try things safely. It uses the same checks, the same photo processing and the same site build, keeps everything in localStorage and IndexedDB, and uses `preview.html` to show the site with the drafts. Rebuild and republish it after changing the admin.
  - **Test online changes** with `tools/dev/mock-github.js` (a git-backed stand-in for GitHub, including sign-in) and `tools/dev/hosted-server.js` (serves `dist/` and runs the functions). Rebuild `dist/` after changing the admin.

## Booking form and inquiries (v1.20)

- **Honesty.** The consultation form sends nothing until `contact` in `content/site.json` (Inquiries › Booking form in the admin) has `collect` switched on, or an `endpoint`, `whatsapp` number or `email`. Until then it shows a summary and says nothing was sent. With `collect`, it posts to `/api/inquiry` and says "Thank you" only when that succeeded; otherwise it falls back to the others, or says plainly that nothing was sent. Keep that honesty if you change it.
- **The Inquiries screen** (owner's request, decision 29) has three tabs:
  - **Inbox:** statuses New, Contacted, Consultation booked, Applying and Closed; private notes; Call, WhatsApp and Email buttons; CSV export; delete for good.
  - **Where they go:** the connectors.
  - **Booking form.**
- **People's details never go in git or `content/`.** Online they live in Cloudflare KV (binding `INQUIRIES`, `edge/inquiries.js`, `docs/hosting-setup.md` step 3b). On a computer they live in `data/` (ignored by git), and in the demo in localStorage. Screenshots in the docs use made-up sample requests only.
- **`tools/leads.js`** is the one place for:
  - checking a request (`normalize`: the hidden `website` field, the time `t`, phone and email);
  - the CSV, with spreadsheet formulas neutralised;
  - every connector: Email (Resend), Google Sheets, HubSpot, Zoho CRM (through Zoho Flow), Salesforce (Web-to-Lead), Pipedrive, Bitrix24 and any webhook (Zapier, Make, n8n).

  The functions, `tools/admin-server.js`, the admin and the demo share it. Add or change a connector there, with plain set-up steps, a `check` and a test in `test-logic.js` (with a stand-in fetch). Services are called only from the server side, never from the browser.
- **Secrets** (API keys, tokens and webhook addresses that contain a key) are saved only on the host, sealed with `SESSION_SECRET`. The admin gets back only `{saved, hint}` (`mask`, `merge`). Never return, log or commit a secret.
- **The public endpoint** (`functions/api/inquiry.js`):
  - refuses other sites' origins, bodies over 8,000 characters, and more than 8 requests in 10 minutes from one address;
  - answers spam with "ok" without keeping it;
  - forwards after answering (`waitUntil`).

  `/api/inquiries/` is owner only, like the rest of the admin, and changes need the admin header. Test both with `tools/dev/hosted-server.js`, which has a stand-in KV; `NO_INQUIRIES=1` tests the missing-storage note.
- **New requests show without reloading:** when the inbox or Overview opens, every minute while either is open, and when the tab comes back into view. A refresh never redraws over typing.

## Business details (decision 51)

- `site.json › business`: up to two phones, email, address (optional map link), opening hours (`mon`…`sun`, `{open, close}` as HH:MM, both empty for closed) and holidays (`{date, name, open, close}`, empty times for closed all day). Edited on the admin's **Business details** screen (Setup).
- The site shows each only once filled in: Book a consultation (`build:book-contact`) and a footer Contact column (`build:footer-contact`, with the hours, the next holidays three weeks ahead by Sri Lanka's date, and the social pages from `marketing.social`). The organisation's structured data gets the address, phone, email and hours.
- One shared module: `business` in `tools/content-rules.js` (checks, hours text, phone links, and the mapping to and from Google). Add any new field there.
- **Google Business Profile** (`functions/api/google/`, host step 3c): owner only, scope `business.manage` only, the Google sign-in sealed with `SESSION_SECRET` in the `INQUIRIES` storage, never in the browser. The callback is proven by a sealed Lax state cookie (the Strict session cookie is not sent on Google's redirect). Push sends only phones, regular hours, special hours and the web address; pull brings in phones, hours, holidays and the address. Tested with a stand-in Google (run after the other tests, which also swap `fetch`).

## Search engines, sharing and marketing (v1.22, decision 34)

- **A page per destination on the host.** `tools/dist.js` writes `/<slug>/index.html` for every destination with a page (`seo.slug`, set once: `study-in-<name>`), with its own title, description, canonical address, share card and structured data, `<base href="/">` and `window.EDV_ROUTE`. `window.EDV_PATHS` makes links use these addresses; `app.js` opens them in place (History API) and moves old `#country/<key>` links to them. Everywhere else (a computer, the admin's preview, the demo) destination pages stay `#country/<key>`. `404.html` answers unknown addresses (without it the host answers every address with the home page). The sitemap lists every destination page once the web address is set.
- **The page head** (`build:head`, `headTags` in `tools/site-build.js`): canonical address (with a domain), Open Graph and X cards (`assets/og/`), verification codes, and JSON-LD: Organization (the brand name, never the legal name), WebSite and FAQPage on the home page; BreadcrumbList and the guide's FAQPage on destination pages. Keep descriptions to about 155 characters (checked).
- **Marketing tags** (Marketing and SEO in the admin, `site.json › marketing`): Google Tag Manager, GA4, Google Ads with a lead conversion label, Meta Pixel, TikTok Pixel, LinkedIn Insight Tag and Microsoft Clarity. Every ID must match its exact format (`TRACKERS` in `content-rules.js`): nothing else reaches a script. `track.js` runs them **only on the live web address**, never in previews, the demo or on a computer.
- **Consent first.** Google tags start in Consent Mode v2 (denied); the other tools load only after "Allow". The choice is kept in the browser and "Cookie settings" in the footer reopens it. Switching consent off is the owner's decision, with a warning.
- **Events** come from `app.js` as `edv:track` (`track()`): `page_view`, `view_destination`, `book_click`, `use_tool`, `lead` (only when a booking request was actually sent) and `contact`. **Never send a name, phone number or email** to any tool.

## Privacy notice (v1.22, decision 35)

`privacy.html` is generated (`privacyPage` in `tools/site-build.js`) from `site.json › privacy` (Settings › Privacy notice in the admin), the booking form's settings and the marketing IDs, so it describes what the site actually does: what the form asks for, where requests go (only the places switched on), how long they are kept, the site's own browser storage, and only the tracking tools whose IDs are set. Never edit it by hand.
- It is linked from the footer, the booking form's note and the cookie banner, and listed in the sitemap.
- The brand name stays lowercase; the legal name appears once, in its footer.
- It names Sri Lanka's Personal Data Protection Act, No. 9 of 2022, and makes no claim beyond what the site does. The owner checks retention and wording with an adviser.
- An email people can write to is needed before the site goes public (a warning, and on the Overview's list); a wrong address blocks publishing.
- The demo builds it from the drafts (`preview.html?privacy`). Add any new tool or storage to `TOOL_INFO` and the page when the site gains one.

## Page loader (v1.22)

The route mark over Midnight on a first visit (`#page-loader`, once per session, never with reduced motion). Since v1.24 (decision 41) it tells a short journey from Sri Lanka: the lime node ripples, a dashed route draws out while a crimson traveller rides it (transform keyframes `pl-ride`, sampled along the path with the drawing's easing) and lights three waypoints, the red node arrives with a ring and the logo rises in; on lift the mark moves up and away before the Midnight fades (`pl-leave`). The story reads in about 1.1 s; only transform and opacity move, plus the route's short reveal, and nothing loops for ever. It fades in only after 0.2 s, `app.js` lifts it when the first hero scene is ready (`hero-first`) or the page has loaded, at most 1.8 s from the start, and its own CSS removes it after 4 s if no script runs. It must never delay the page. The admin shows the same mark while it loads.

## Smooth scrolling

`smoothScroll` in `app.js` glides mouse-wheel and trackpad scrolling. It must stay off with reduced motion, leave touch, keys, the scrollbar and links to the browser, step aside when anything else moves the page, and leave nested scrollers and open dialogs alone. `parallax.js` settles the hero only once the glide has ended (`smoothScroll.busy()`, `smooth-scroll-end`).

## Image loading

- The hero loads its first scene alone, then the others one at a time, in order (`loadInOrder` in `parallax.js`). The self-playing hero (v1.22) loads only the next scene, and each crossfade fetches the one after it (all 13 at once cost about 6.5 MB). On a destination page the home hero's photos wait until the home page is shown.
- Fonts are served from the site (`assets/fonts/`, v1.22): Sora and DM Sans, Latin and Latin Extended, preloaded; no request to Google Fonts. Until `parallax.js` runs, the first hero scene is drawn at its final size (`.hero-js`), so nothing shifts when it takes over. Scenes are stacked in one frame, so never rely on `loading="lazy"` there: a scene's photos stay `display:none` (`.hero-js`) until it has `data-load`.
- Every hero landscape has a colour placeholder sampled from its photo (`--scene-ph`), and hero and section photos fade in only once fully loaded (`.is-ready`). Re-sample the placeholder if a landscape ever changes.
- Section photos start loading two screens ahead, and the rest load in page order after the hero (not with Save-Data or on 2G).
- **Photos in order, at full quality (v1.23, owner: "Do not lose the image quality").** Fix delays by ordering requests, never by smaller, re-compressed or lower-quality copies, and never by changing `sizes`.
  - The home page's section photos wait for the hero's first scene (`sectionPhotos` in `app.js`; `.photos-wait`, set in the head, hides them so the browser's own lazy loading leaves them alone). They come at once if the visitor scrolls on, and after 6 s whatever happens (also without `app.js`).
  - A destination page loads its header photo first, then its other photos one at a time in page order (`imageLoading.inOrder`). Its At a glance photo is held (`data-held`, addresses in `data-src`/`data-srcset`) until the header photo has arrived or its section reaches the middle of the screen; with Save-Data or 2G it is given back at once. Theme, menu and destination-page photos are fetched when a visitor points at or focuses the control that shows them.

## Hero performance

The hero must stay smooth when scenes switch.

- `parallax.js` runs in four modes: compositor (CSS scroll-driven animations, keyframes generated in script), script fallback (spring engine), self-playing and static (reduced motion). Test all four after any change.
- **Self-playing hero (owner decision 32).** With more than 5 scenes (`AUTO_FROM`, and `HERO_AUTO_FROM` in `content-rules.js` for the admin), the hero is one screen, not pinned to the scroll, and crossfades to the next scene every 6.5 seconds (`HOLD`, `FADE`), going round from the last to the first. It writes only `transform` and `opacity`, waits for the next scene's photos, and pauses while a mouse is over it or keyboard focus is in it, when it is off screen or the tab is hidden, and with its pause button. With reduced motion it never plays (static mode). With 5 or fewer scenes the hero moves with the scroll as before.
- Animate only `transform` and `opacity`. Never put `backdrop-filter` or `filter` over moving hero layers.
- Keep three layers per scene (landscape with its grade painted inside, title, students) and the single shared `.stage-shade`. Do not add per-scene full-screen layers.
- The scenes sit in their own stack (`.destination-viewport` has `z-index:0`): the compositor mode numbers them 0 to n-1, and without it scenes from the eighth on would cover the shade, the buttons and the rail (decision 31).
- Keep hero images at 2,048 px wide or less.
- Change accessibility attributes only when the active scene changes, not every frame.
- Anywhere on the page, avoid infinite animations of properties other than `transform` and `opacity`. They repaint every frame and slow the hero.
- Section backgrounds follow the same rules: scroll parallax animates `transform` on `.bleed-media`, pointer depth writes `translate` on `[data-depth]`, and fades are static. Pointer effects run only for a mouse with motion allowed (`.pointer-fx`).
