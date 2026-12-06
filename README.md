# edventure website v1.23

Study abroad advice for students and families in Sri Lanka. Built to the edventure Brand Guidelines 2.0: lowercase name, Crimson / Lime / Slate palette, Sora headings and DM Sans body, route-line motifs, WCAG 2.2 AA contrast.

## Open and edit

Open `index.html` in a desktop browser, or serve the folder as a static site (for example `python3 -m http.server`). Keep `styles.css`, `app.js`, `parallax.js` and `assets/` beside it.

- **Content** (destinations, section text, FAQs, stories, settings) lives in `content/`. `node tools/build.js` writes it into `index.html`; `node tools/build.js --check` fails on errors or out-of-date output. The output is committed, so the site still opens with no build step.
- **The admin.** Online at `/admin/` once hosted (`docs/hosting-setup.md`), or on a computer: run `node tools/admin-server.js` and open http://localhost:8790/admin/. It needs Node.js 20 or later, git, and Python 3 with Pillow for photos. The owner's guide is `docs/admin-guide.md`.
- `node test-logic.js` runs the planning-tool logic checks and the content, build and switch checks.
- `node build-preview.js <output.html>` builds a single self-contained preview file with every image embedded. The output is ignored by git.
- `node tools/install-photos.js <folder>` installs photos sent in one go (named by slot, for example `lf-us-1.png`) as the site's built-in photos, with the admin's checks. See the notes at the top of the script.
- `python3 -I tools/import-images.py <pack folder>` turns an image pack (PNG files named by slot) into the WebP files the site uses, with smaller copies for phones (needs Pillow). It skips hero images, which are fixed. The pack layout is in `docs/image-prompts.md` §11.
- `docs/image-prompts.md` (Edition 2, ultra quality) holds a complete prompt for each photo style and a scene for every image slot, with people-scale framing, tool settings for 4K results, a quality workflow and a review checklist.

## Make the booking form live

The consultation form works without a server. Until it is connected, it prepares a summary the visitor can save and says plainly that nothing was sent.

**Recommended (v1.20): collect requests in the admin.** Switch on **Collect inquiries here** (Inquiries › Booking form), and publish. Online, add the storage first (`docs/hosting-setup.md`, step 3b). Each request then arrives in **Inquiries**, and can go on to your email, a Google Sheet or your CRM as a lead (**Inquiries › Where they go**: Email, Google Sheets, HubSpot, Zoho CRM, Salesforce, Pipedrive, Bitrix24, or any tool through Zapier, Make or n8n). People's details are never stored in the repository.

**Fallbacks**, used without collection or if sending fails. Set them in the same tab, or in `contact` in `content/site.json`:

- `endpoint`: a form service URL that accepts a JSON POST (the request includes every field plus a ready-to-read `message`).
- `whatsapp`: your number in international format, digits only. The form opens WhatsApp with the request written out.
- `email`: the address that should receive requests. The form opens the visitor's mail app.

## Page structure

The homepage follows the order families usually need when deciding: why trust us, what applies to me, how it works, where to go, what it costs, what parents need, remaining questions, then booking.

1. **Hero:** one scene per destination, with a minimal vertical slide indicator at the right edge. With more than five scenes it plays by itself (with a pause button); with five or fewer it moves with the scroll.
2. **Why edventure:** the value proposition, four promises and the main call to action, over a full-bleed photo.
3. **Your starting point:** tabs for school leavers, graduates and working professionals, each with the decisions that matter, routes to explore and the right tools.
4. **How it works:** four steps, each stating what the family leaves with.
5. **Compare destinations:** pick any two on a route line and a study level, then compare course length, start dates (with a start-month planner), currency, cities, the question to ask and official links.
6. **Costs:** the live first-year estimate in rupees plus six planning tools.
7. **Student stories:** real stories only, each shared with the student's permission. A list of stories on a route line, the open story with its journey from home to campus, a destination filter and previous/next buttons. Until the first real story is added (Student stories in the admin, `content/stories.json`), the section says plainly that stories are on their way.
8. **For parents and guardians:** the four questions parents ask first.
9. **FAQ** and **Book a consultation** (short form, with what happens next).

On phones, a call-to-action bar appears after the hero and hides near the booking form.

Each destination has its own page (`#country/<key>`; on the host, `/study-in-<name>/`), in the same style. In order:
- the page header;
- At a glance;
- the four-step route;
- the **student guide**: eight topics, each with its official pages;
- campus life;
- the official requirements;
- **for parents and guardians**: whether the university is genuine, under-18s, emergencies, when to call, paying fees;
- **questions**;
- planning tools and booking.

## v1.23 changes

**The logo, distance and weather on destination pages, and photos in order.**

- **The owner's logo** everywhere the name is shown as a mark: header, footer, page loader, privacy notice, "Page not found", the admin, share cards, the browser tab icon and the logo search engines show. Its lettering is black on light backgrounds and white on dark ones; the lime and red marks keep their colours. `node tools/logo.js <logo.svg>` installs a new file (then `node tools/build.js` and `node tools/share-cards.js`).
- **The destination hero line**, same design, new line: a plain thin white line with the distance from Colombo in the middle and the weather at both ends.
  - Typical weather for this month is built in (NASA POWER, `tools/climate.js`).
  - On the host, the weather now (MET Norway through `/api/weather`, `functions/api/weather.js`), refreshed every 30 minutes.
  - Each destination's city and its position are on its Page text tab in the admin.
- **Photos in order, at full quality.** Same files at the same sizes; only the order changed:
  - the home page's section photos wait for the hero's first scene (a slow phone sees it in 3.2 s instead of 6.3 s);
  - destination pages load their header photo first, then the rest one at a time in page order.
- **The footer** lists destinations in two columns when there are more than eight.

## v1.22 changes

**Faster, measurable and ready for search engines.**

- **Audit and fixes.** Lighthouse, accessibility checks and a sweep of every page and admin screen at 16 screen sizes, from 320 px phones to 2,560 px screens and phones held sideways. On phones:
  - the home page downloads 3.0 MB instead of 7.8 MB, because the hero loads only the next scene;
  - the first paint comes at 1.2 s instead of 2.8 s, because the fonts are served from the site;
  - destination pages download 1.1 MB instead of 8.4 MB, with no layout shift;
  - accessibility, best practice and SEO stay at 100.
- **A page loader** in the brand's route mark: brief, once per visit, and never with reduced motion.
- **Marketing and SEO** in the admin:
  - Google Tag Manager, Analytics, Ads, Meta, TikTok, LinkedIn and Clarity, asking visitors first;
  - Search Console, Bing, Meta and Pinterest verification;
  - social profiles;
  - events for page views, destination views, booking clicks, tools and leads, with no personal details.
- **Search engines:**
  - each destination's own page at /study-in-<name>/ on the host;
  - a sitemap, a real "Page not found" page, structured data, share cards and caching rules.
- **Destination photos:** the 152 photos still missing were installed. Every destination has its Student guide and For parents photos, the UK, Australia, New Zealand, Canada and Europe have their own At a glance photos, and each European country has its own page header.
- **A privacy notice** (`privacy.html`, linked from the footer, the booking form and the cookie banner), built from the site's settings: what the form asks for, where requests go, how long they are kept, and only the tracking tools whose IDs are set. Settings › Privacy notice in the admin; add the email people write to before going public.
- **Destination pages:** "Explore another destination" removed. Two optional photo places each (Student guide and For parents) in the home page's style, with prompts in `docs/image-prompts-destination-sections.md`.

## v1.21 changes

**A student guide on every destination page.**

- **What students and parents ask, for all 31 destinations.** It was researched from official sources and from what study-abroad sites cover (decision 33):
  - eight topics: how you apply, entry and English, costs to plan, work while you study, after you graduate, health cover, where you'll live and everyday life;
  - five answers for parents and guardians;
  - three or four questions.
- **Official pages beside every rule.** Work and after-study rules always show their official page, and the checks refuse them without one. 67 official links and 16 official domains were added. Nothing claims a fee, a result or a scholarship.
- **The time difference to Colombo**, including summer time, is worked out on the page, so it never goes stale.
- **Kept light.** The guides load from `guides.json` only when a destination page opens, so the home page is unchanged.
- **The admin:**
  - a **Student guide** tab for each destination, with help;
  - new kinds of official link;
  - a checklist item.

  Every guide starts as "to check": read it against its official pages and press "Checked today" before the site goes public.
- **The self-playing hero** (decision 32): with more than five scenes the hero changes by itself every 6.5 seconds. It pauses on hover, on focus, off screen and with its pause button, and stays still with reduced motion.

## v1.20 changes

**More destinations, ready to switch on, and an admin for a beginner.**

- **26 researched destinations, as drafts.** Visitors see none of them until the owner switches one live and publishes.
  - **Worldwide:** United States, Malaysia, Singapore, United Arab Emirates, Japan, South Korea, China and India.
  - **Under Europe:** Ireland, Germany, the Netherlands, France, Italy, Sweden, Finland, Denmark, Norway, Hungary, Poland, Spain, Latvia, Lithuania, Cyprus, Malta, Switzerland and Austria.
  - **Content:** each has page text, typical course lengths and intakes, and links to official government pages; the 29 new official domains are in Settings.
  - **Checks:** the owner confirms the links and facts ("Checked today") before a destination can go live.
- **Pages before photos.** A destination switched on without photos gets route lines and nodes in its page header and menu card. Menus, the footer and the description stay tidy with many destinations.
- **The admin:**
  - step-by-step help on every screen;
  - a "What would you like to do?" list on the Overview;
  - filters and a search for destinations;
  - a checklist for each destination, with a Switch live button and private notes;
  - line icons in the site's style.
- **Drafts don't block publishing.** What a hidden destination still needs is listed as "before it goes live".
- **All 26 switched on** at the owner's request. Their official links and typical facts are listed "to check before the site goes public", in the admin.
- **Photo prompts for ChatGPT:** `docs/image-prompts-chatgpt.md`, with a copy-and-paste page and a reference photo pack.
- **A more organized admin:**
  - a grouped menu, a find box (`/`), breadcrumbs, Ctrl/⌘+S to save, Undo for switches and Europe's countries folded;
  - a Photos screen that shows every slot and adds many photos at once.
- **Every new destination's photos (decision 30).** 146 photos installed as the built-in photos: three campus photos and the At a glance pair for all 26, plus a landscape and a hero cut-out for the eight worldwide destinations. People sizes were measured automatically, and each can be replaced in the admin.
- **Where each photo goes.** Every slot says where it shows. **See where they go** draws the destination's page, home hero and menu card with its photos in place, and a small map sits beside each slot.
- **Inquiries.** The booking form's requests arrive in the admin:
  - an inbox with statuses, notes, one-press Call, WhatsApp and Email, a CSV download, and delete;
  - forwarding to Email, Google Sheets, HubSpot, Zoho CRM, Salesforce, Pipedrive, Bitrix24 or any webhook, each with short steps and a test lead;
  - spam and flood protection.

  Collection is off until the owner switches it on. The form gained an optional email field.

## v1.19 changes

**The admin online, with GitHub sign-in** (owner only). Setup steps: `docs/hosting-setup.md`.

- **Sign-in.** A GitHub App limited to this repository. Only the owner's GitHub account is let in, and the token never reaches the browser.
- **Drafts and publishing.** Saving makes a draft commit on `content-drafts`, which the host previews. Publish makes it the live site on `main`. History and "put this version back" work online too.
- **Photos** are checked and resized in the browser, with the same rules as `tools/images.py`.
- **Deploy.** `node tools/dist.js` builds the folder the host deploys, with only the public files.
- **Testing.** `tools/dev/` holds stand-ins for GitHub and the host.
- **The demo.** `node tools/demo.js` builds a browser-only copy of the admin for trying everything safely.
- **Confirmations.** Every question (remove, throw away, put back, leave without saving, sign out) is asked in the admin's own dialog.

## v1.18 changes

**The back end, phases 1 to 3** (`docs/backend-prompt.md`).

- **Content files and a build step.** Destinations, section text, FAQs, planning-tool lists, stories and settings moved from the code into `content/`.
  - `tools/build.js` writes the hero scenes and the site data into `index.html`.
  - `tools/content-rules.js` checks everything against the owner's rules.
  - Nothing on the site changed visibly: 24 full-page screenshots matched v1.17.
- **Destinations come and go.** Each destination is draft, live or paused, and has switches for Home hero, Destinations menu, Compare, Planning tools, Booking form and its page.
  - A paused destination disappears everywhere, and an old link to it shows an honest note.
  - European countries sit under Europe (menu, Europe page, a link back to Europe) and are shown through the Europe scene, which stays as it is.
  - Every other destination gets its own hero scene, with a switch. The hero takes 1 to 16 scenes (13 since decision 31); with more than 5 it plays by itself, with a pause button (decision 32).
  - Route pickers scroll sideways when they have more than six stops.
- **The admin** (`admin/`), built on the site's own stylesheet, with route-line navigation and light and dark modes:
  - the switch list, an add-a-destination wizard, and destination editing;
  - photo upload with checks and people-scale measuring;
  - home page text, stories, FAQ, tools, contact and settings;
  - preview, publish and version history.

  It runs on your computer for now; online sign-in and publishing come with hosting (phase 4).

## v1.17 changes

**Compare destinations has more room.** The comparison board's rows, chips, start planner and "ask" boxes have more space around them, with more room above the board and around the note. Phones too. Nothing was removed.

**Back-end prompt.** `docs/backend-prompt.md` is a complete brief for building an admin panel that matches the site. It covers:

- **Switches** for each destination: Live, Home hero, Destinations menu, Compare, Planning tools, Booking form and its page.
- **Destinations over time:** adding new ones and pausing or removing others.
- **Editing the site:** text, stories, FAQs, contact settings and photos, within the brand rules.
- **Preview, publish and version history.**

Europe keeps its hero scene; European countries sit under it. Every other destination gets its own hero scene with a switch.

**Images for new destinations.** One prompt makes a new destination's whole image set: hero landscape, hero cut-out, "At a glance" day and evening, and three campus-life photos (`docs/image-prompts.md` §6c).

## v1.16 changes

**Destination pages redesigned.** The United Kingdom, Australia, New Zealand, Canada and Europe pages now use the home page's design:

- a full-screen hero with the destination's own landscape from the home page, a "Sri Lanka to destination" route line, the title and two actions;
- the route-line switcher from Compare destinations, with the current destination lit;
- "At a glance": a full-height photo with soft fades and four cards (student cities, typical course length, main intakes, currency), as in Why edventure;
- "Your route": four numbered steps on the How it works route (shortlist, cost, timeline, official steps), each with an equal "You leave with" box and a tool or the official source;
- "Campus life": one large photo and two smaller ones that open the photo viewer;
- official sources as route-node cards showing the government domain;
- the planning tools and a booking panel with route lines.

Europe has the same page (its hero and photo are the Europe landscape; no gallery yet). The image prompt for the ten destination photos (`dest-<k>-light` and `-dark`) is in `docs/image-prompts.md` §6b.

## v1.15 changes

**Crisper photos at 2,000 px.** The owner's enhanced versions are in, at 2,000 px wide (the old files were 1,448 to 1,672 px), with cleaner skin and finer detail: nine section photos (Why edventure light and dark, Starting point "after O/Ls" light and dark, "after a degree" dark, "already working" dark, Student stories dark, Book a consultation light and dark) and ten destination gallery photos (all but Canada 2 and 3). They are served exactly as supplied; the phone and card copies are made from them. Laptops and phones now get noticeably sharper section photos.

**Longer, more natural fades.** Every section photo fade is about a quarter longer (side fades 56% → 68% of the photo, top and bottom fades longer to match, the Book a consultation light wash and phone bands too).

**Kept as they were:** For parents dark (the enhanced version is framed closer with the family on the right, where the photo fades under the text, so the mother disappeared) and the four light photos that arrived only as chat images (Starting point "after a degree" and "already working", Student stories, For parents).

## v1.14 changes

**Crisper light-mode photos.** The owner's enhanced versions of six light-mode home page photos are in (Why edventure, the three Starting point photos, Student stories, For parents): same pictures and framing, sharper detail in hair, skin, knitwear and paper. Book a consultation keeps its previous photo, which measured sharper than the enhanced one.

## v1.13 changes

**Sharper section photos.** The photos behind the sections are drawn wider than their box (cropped to cover it and slightly oversized for the parallax), but the page told browsers they were drawn at box width. On ordinary laptops and many phones the browser therefore loaded the 960 px phone copy and stretched it to about 1,700 px. Each photo's `sizes` now matches how wide it is really drawn, so every laptop and phone loads the full-size file (phones download about 1 MB more in all). The Student stories photos are back to the owner's files exactly as supplied (they had been re-compressed). `docs/image-prompts.md` §9b has a prompt for enhancing the photos without changing them.

## v1.12 changes

**Larger hero portraits.** The student cut-outs in every hero scene are drawn 12% larger at every screen size (on a 1440 × 900 laptop 1,090 px wide instead of 973 px). They sit a little lower, so heads stay clear of the title and copy. On phones and tablets the outer shoulders reach just past the screen edges. The image files are unchanged.

**The people scale follows.** The hero is the standard for people size across the site, so the standard grew with it: section photos with people (Why edventure, Starting point, For parents), the phone photo bands and the destination-page photos may now show people up to 12% larger, still never larger than the hero. Starting point and For parents (light) now fill more of their sections.

## v1.11 changes

**Smoother photo fades.** Every section photo (not the hero) now fades into its section on a nine-stop cosine curve, with no visible start, end or bend, and the fades are longer. Book a consultation's light wash and the phone photo bands use the same curve.

**Full-height section photos.** On desktop and laptop the photos run the full height of their section wherever the people scale allows: Why edventure, Student stories, Book a consultation and For parents (dark). Where a section is taller than its photo can be drawn without making people larger than the hero (Starting point; For parents in light mode), the photo is as tall as the people scale allows, sits where its people belong and dissolves into the section colour on every edge. Starting point's heading now sits on the left, like Student stories, so the photo can run up the right side.

## v1.10 changes

**Sample stories.** Student stories now shows five sample stories (UK, Australia, Canada, New Zealand, Europe) so the section can be seen working. They are labelled on the page: a note above the list says they are samples and not real reviews, each story carries a "Sample story" tag, and each list entry says "Sample". They use common first names only, name no real university and claim no result. They show only while `stories` in `app.js` has no real story; the first real story replaces them all. Set `SHOW_SAMPLE_STORIES = false` in `app.js` before the site goes public.

**Student photos.** Each story has a place for the student's own photo: a head-and-shoulders cut-out with the background removed, standing in an arch (a tall route node) beside their words. On phones the photo shows in the small round avatar instead. Samples show a dashed outline where a real photo will go. Add a photo as `photo:'assets/stories/<file>.webp'` (about 800 × 1000 px, transparent WebP), only with the student's permission. The photo brief and a background-removal prompt are in `docs/image-prompts.md` §7b.

**Phones.** The destination filter is one swipeable row.

**Starting point uses the How it works route.** The three decisions in each tab now sit on the same curved dashed route as How it works, with numbered nodes (01, 02, 03) that fill when you point at a decision, and the route draws itself in each time you switch tab. On phones the route runs down the left, as in How it works, and both routes now stop at the last node.

**Student stories background.** The owner's two new photos are in: `stories-light` (daylight) and `stories-dark` (blue hour), a still life of a map of Sri Lanka with a crimson thread between brass pins, tea and a notebook. On desktop the photo sits at the top right and fades into the section; the heading and intro moved to the calm left, and the cards overlap its faded lower edge. On phones it is a band under the heading.

**How it works boxes.** The four "You leave with" boxes are now exactly the same size and start level with each other, at every screen size.

## v1.9 changes

**Vertical slide indicator.** The hero's indicator is now five small dots on a faint vertical hairline at the right edge, centred in the screen (below the title and copy on narrow phones): 24 × 120 px, 5 px dots, no labels or glow. The current scene's dot is lime and the hairline fills down to it as you scroll. Each dot is a button to its scene, and a 1 px dark ring keeps the dots visible over bright skies.

**Faster images.**

- The hero's five scenes used to download all at once (lazy loading cannot tell stacked scenes apart), so the first scene waited for the other four. Now the first scene loads alone and the others follow one at a time, in order. On a 10 Mbps connection the first scene shows in 0.8 s instead of 1.3 s; on a 4 Mbps connection in 2.0 s instead of 3.6 s.
- Each landscape shows a soft placeholder in its own colours until its photo arrives, and every hero and section photo fades in once it has fully arrived, instead of drawing in half-loaded.
- Section photos start loading two screens ahead, and once the hero has loaded the rest load quietly in page order (skipped with Save-Data or on 2G).
- Pointing at the theme switch fetches the other theme's photos for the part of the page on screen, and the switch waits a moment for them (on a 4 Mbps connection the new photo shows after 0.1 s instead of 2.4 s). The destinations menu and destination-page photos are fetched when a visitor points at or focuses their links.

**Smooth scrolling.** Mouse-wheel and trackpad scrolling glide instead of stepping, so the hero scenes and section photos move in one continuous motion. Back to top glides too. Touch, keys, the scrollbar and links keep the browser's own scrolling; the glide is off with reduced motion, while a dialog is open and inside menus and lists that scroll on their own.

**Student stories.** The section is back on the page as an interactive design for real stories: a list on a route line, the open story with its journey line (home town to study city), the student's words, course, university and intake, a destination filter with counts, previous/next buttons and arrow-key navigation. A story needs a `consent` date to show. There are no stories yet, so the section says so honestly and invites a consultation.

**Every screen size.** Checked from 320 px phones to 2560 px screens, tablets and phones held sideways. Fixed: the page could be nudged sideways by up to 25 px between 600 and 1280 px wide (the Book a consultation route lines); on phones held sideways the hero buttons sat below the fold; the parent checkbox is now 24 px; the small Compare labels are now 12 px.

## v1.8 changes

**Light theme photos that match.** Book a consultation now has a daylight photo for light mode (`assets/bg/book-light.webp`: the same canal and college town by day, with a pale, misty left side). In light mode the section uses dark text on a light wash, and its route lines use the light-theme colours; dark mode keeps the blue-hour photo and white text. For parents has a new light-mode photo, the daytime twin of the dark-mode family, sized to the hero's people scale.

## v1.7 changes

**New photography.** The owner's new image set is in every slot it covers: all 11 section backgrounds (both themes and Book a consultation), the 12 destination gallery photos and the 5 hero student cut-outs. The hero landscapes stay the v1.3 set. The new cut-outs were made fully opaque (they arrived 96 to 99% opaque, which let the landscape show faintly through the figures).

**People scale kept with the new pictures.**

- The hero standard was re-measured for the new cut-outs (a head is 16.7% of the cut-out's width) and every section photo was measured again. People in Why edventure, Starting point and For parents come out at the hero's size or slightly smaller in both themes, on desktop, tablet and phone.
- The new gallery photos are close-ups. The destination page header now draws its photo at people scale, right-aligned and fading into the card, and leads with each destination's widest-framed photo (UK 2, Australia 3, New Zealand 1, Canada 3). The photo viewer caps each photo at people scale. On phones the gallery uses two columns.
- Starting point: one photo position was retuned so the "after a degree" group sits clear of the panel, and on phones the panel overlaps less of the photo band so faces stay visible.

## v1.6 changes

**Compare destinations, compact.** The section is about 30% shorter (1,441 to 1,038 px tall at 1440 × 900, 2,140 to 1,493 px on a phone) with the same information and interactions:

- The destination page and official guidance links sit under each destination's name.
- Four rows: course length (with year bars on the same line), start dates (month chips, and the next intake once a month is picked), currency and cities together, and the question to ask before applying.
- The start-month planner is one slim strip.

**People at the hero's scale everywhere.** The hero portraits are the standard. A head in the hero cut-outs is about 16% of the cut-out's width (about 160 px on a 1440 × 900 laptop, 64 px on a phone). The Why edventure, Starting point and For parents photos are now drawn so their people come out the same size, on desktop, tablet and phone (Why edventure was 1.8 times larger and For parents 1.4 times). On phones, the destination page's top photo keeps the same scale and fades into its card. Gallery cards and the enlarged photo view already show people smaller than the hero.

**A minimal slide indicator.** The side rail became five small nodes on a hairline route along the bottom of the hero. The line fills as you scroll and the current scene's node turns lime. Each node is a button that travels to its destination. It replaces the side rail, so there is still one indicator.

## v1.5 changes

**Hero images back to v1.3, and fixed.** The hero uses its v1.3 landscapes and student cut-outs again, with their v1.3 sizes and phone crops. Every other v1.4 change stays. Hero images will not be changed again. The image import tool now skips hero and student images, so a future image pack cannot replace them.

**Compare destinations, redesigned for students.** The section has no background photos and no coloured edge lines on its cards.

- *Choose two destinations* on a route line. The two picks light up (crimson for the left column, lime for the right), and the stretch of route between them glows. A new pick replaces the one picked first. *Swap sides* flips the columns.
- *Studying for*: a Bachelor's or Master's switch, so the table shows only the course length that matters. Year bars show the usual length (filled) and where some courses run longer (outlined). The shorter destination is marked "Usually shorter".
- *Start dates*: each destination's main intakes (filled) and intakes some courses offer (outlined). *When would you like to start?* is a January to December row. Picking a month shows each destination's next typical intake and how many months away it is.
- Currency, student cities, the question to ask before applying, and the next step (destination page and official visa guidance) follow in the same table.
- On phones the two destinations sit side by side under each row title. The month row keeps 24 px tap targets and scrolls inside its own box on 320 px screens.
- It works with the keyboard and with screen readers: it is a real table with row and column headers, the picker and months are buttons, and changes are announced. With reduced motion it has no animation.

## v1.4 changes

**New photography in every slot.** The supplied image pack replaces all stand-ins: 11 section backgrounds, 6 hero landscapes (including Europe at night), 5 hero cut-outs of students and 12 destination gallery photos. Each was checked against the brand guide and its slot brief before use.

- Every image is served at its own size or smaller, never enlarged. Phones get smaller copies (960 px backgrounds, 1200 px hero landscapes, 1296 px cut-outs, 828 px gallery cards), and large views and the photo dialog use the full 1672 px gallery files.
- Images are WebP, which every current browser shows. AVIF copies would be about a third smaller and decode as fast in Chrome, but iPhones on iOS 15 or older cannot show AVIF, so each picture would need a WebP fallback as well. That is a possible next step.
- Photo framing was retuned for the new pictures: dark-theme background positions, and the phone hero crop for each destination so its landmark stays in view.
- The old graded photos and the scripts that made the stand-ins (`tools/grade.py`, `tools/make-bg.py`) are removed. The repository's images went from about 21 MB to about 8.5 MB.

## v1.3 changes

**Photos behind the content, not in boxes.** The Why edventure, Starting point, Compare, For parents and Book sections now use full-bleed background photographs that fade into the section colour, in both themes. Light theme uses Lime Fusion daylight photos; dark theme uses Crimson × Midnight evening photos.

- *Why edventure:* the photo sits to the right of the copy and fades under the four promise cards.
- *Starting point:* each tab has its own background, and pointing at a tab previews it.
- *Compare:* the two chosen destinations' landscapes meet in the middle behind the cards and cross-fade when the choice changes. Hovering a card brings its landscape forward. (Removed in v1.5.)
- *For parents:* the photo fills the left side with a caption chip.
- *Book a consultation:* an evening campus town behind the form, under a dark wash for readable white text.
- On phones, each photo becomes a full-width band that fades at the top and bottom, with the content overlapping it.

**Movement.** Background photos drift more slowly than the page as you scroll (a parallax effect run by the browser's compositor, with a light script fallback). With a mouse, photos and the caption chip ease towards the cursor at different depths, cards tilt slightly, and section buttons lean towards the pointer. With reduced motion, or on touch screens, all of this is off.

**Image slots.** Background photos live in `assets/bg/` with one file per slot. In v1.3 they were stand-ins prepared from the existing photos; v1.4 replaces them with the new photography.

**Performance.** Hero transitions measure the same as v1.2 (same test, within run-to-run noise). Only `transform`, `translate` and `opacity` change while scrolling or pointing, and there are no filters, backdrop filters or infinite animations. Background photos are decoded before they scroll into view.

## v1.2 changes

**Hero transitions.** Measured at laptop-like settings (2× pixel density, 4× slower CPU), the old version dropped or half-drew 133 frames in a pass through all five scenes. The causes were per-frame scripting on the main thread, five full-screen layers per scene, 2,752 px images on high-density screens and decorative loops elsewhere on the page that repainted the whole document every frame. Now:

- In browsers with scroll-driven animations, the compositor moves the scenes directly from the scroll position, so motion stays in step even when the main thread is busy. Other browsers use the spring engine, and reduced motion uses the static mode.
- Each scene has three layers (landscape with its grade, title, students), with one shared shade above all scenes.
- Only the active scene and its neighbours are painted and animated.
- Hero images are at most 2,048 px wide.
- No infinite or repainting animations remain on the page.

The same test now drops or half-draws 72 frames (most are the test machine's software rendering), with main-thread paint down from 372 ms to 4 ms and no checkerboarding.

**Sections after the hero** were rebuilt around the order above, using conversion practice from education marketing research: one repeated call to action, content for parents, process clarity, objection-handling FAQ and a short form that explains what happens next.

## Content notes

- Copy makes no claims about admissions, scholarships, partners, outcomes or fees. Visa and work-rights content points to official government pages. Course lengths and intakes are presented as typical patterns, with a note to confirm them with each provider.
- No testimonials or statistics are invented. The stories section stays hidden until real ones are added.
- No official logo master was supplied, so the name is set as text in Sora.
- The footer legal line reads "Edventure (PVT) Ltd · Sri Lanka". The company name keeps its capitals, and the brand name elsewhere stays lowercase.
- The quick estimate uses only the figures and exchange rate the visitor enters. Nothing is stored or sent.
