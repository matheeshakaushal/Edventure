# edventure v1.23 verification

**The logo** (decision 38). Traced from the owner's PNG with potrace (0.994 overlap with the original at 4× size), installed with `tools/logo.js`.
- Looked at: the header over the hero (white) and on the page (black in light theme, white in dark), the footer in both themes, the page loader, the privacy notice, a phone's header, the admin in both themes, and all 32 share cards (no overlap with the title).
- The tab icon is the two marks alone; the search engines' PNG is 1,200 px with a transparent background.

**The destination hero line.**
- Same layout as v1.22; the line is a plain 1 px white line. The distance and weather fit on one line on laptops and on two rows on phones (390 px: the line had been 470 px wide before the phone layout).
- A screen reader hears one sentence: "From Sri Lanka to Japan, about 6,850 km from Colombo to Tokyo. In Sri Lanka: … In Japan: …".
- The weather now, end to end: `tools/dev/hosted-server.js` with a stand-in MET Norway. The Germany page showed the stand-in's temperatures, marked live ("weather now" for screen readers). With the stand-in stopped, the typical weather stayed.
- Europe (a region) shows no distance or weather.

**Photos in order, at full quality** (same files, same `sizes`). Measured with Chrome at 3G (1.6 Mbit/s, 150 ms, 4× slower CPU) on a 390 × 844 phone and 4G on a 1,440 × 900 laptop, from `dist/`:

| | Before | After |
|---|---|---|
| Home, phone 3G, no scrolling: first hero scene arrives | 6.3 s | 3.2 s |
| Home, phone 3G: section photos requested | 1.3 s (with the hero) | after the first scene, or on the first scroll |
| Japan page, phone 3G: header photo late | 2.4 s | 1.3 s |
| Japan page, phone 3G: gallery photos late | 1.1 s | 0 |
| Japan page, phone 3G: For parents photo late | 0.84 s | 0.08 s |
| Germany page, laptop 4G: header photo late | 0.20 s | 0.16 s |

- The At a glance photo comes back in both themes (its evening copy in dark theme), on the host's pages and on `#country/<key>` pages; nothing is left held.
- The section photos are let through by the first scene in every hero mode, including reduced motion (static).

**Footer.** With 31 destinations the list has two columns on laptops and spans the footer on phones.

**Checks.** `node test-logic.js`: 27 tests pass. `node tools/build.js --check`: up to date.

# edventure v1.22 verification

**The audit** (decision 34). The site was served from `dist/` by a host-like server, with compression and caching.

| | Before | After |
|---|---|---|
| Home page, phone (Lighthouse): first paint | 2.8 s | 1.2 s |
| Home page, phone: download | 7.8 MB | 3.0 MB |
| Destination page, phone: largest element | 9.1 s | 3.8 s |
| Destination page, phone: download | 8.4 MB | 1.1 MB |
| Destination page, desktop: performance score | 87 | 99 |
| Layout shift, laptops (home) | 0.054–0.062 | 0.003 or less |
| Layout shift, destination page | 0.06 | 0 |
| Accessibility, best practice, SEO | 100 | 100 |

**Found and fixed:**
- **Hero photos.** The hero loaded all 13 scenes' photos (26 files) at once. Now it loads the current and next scene, and one more with each crossfade. On destination pages, the home hero's photos wait until the home page is shown.
- **Fonts.** Google Fonts blocked the first paint. The fonts are now served from `assets/fonts/` (variable Sora and DM Sans, Latin and Latin Extended, SIL OFL) and preloaded.
- **Hero layout shift.** Before `parallax.js` ran, the first hero scene was drawn at 92% of the screen and its landscape at a different inset. Both now start at their final size, with `.hero-js` set in the head.
- **Direct destination links.** These showed the home page first. The page's place is now kept in its header's colour (`.route-sub`).
- **The desktop destination page shift** (0.751, found after the first round of fixes, before the place was kept): the footer showed first, then jumped. Fixed by keeping the page's place.
- **axe-core** (site in both themes, and all 23 admin screens):
  - month buttons and gallery buttons whose spoken name differed from their words (WCAG 2.5.3);
  - the admin's hero preview boxes without a role;
  - a skipped heading level on the FAQ screen;
  - low-contrast words on locked photo tiles.

  No other findings.
- **Screen sizes:** 16 sizes from 320 × 640 to 2,560 × 1,440, plus phones held sideways, on 5 site pages and 7 admin screens. Fixed:
  - "Back to top" and small admin links below 24 px;
  - the admin's destination tabs running past the edge (they now wrap on wide screens and scroll on phones);
  - the destination header not fitting a phone held sideways.

  Now: no sideways scrolling, nothing past the edge, no clipped text and no script errors at any size. The tab rows scroll sideways on phones by design.
- **HTML validator.** Only intended patterns remain: list roles kept for screen readers, and dialog titles and the lightbox photo filled in by script.

**Destination switcher removed.** Destination pages go from the header straight to At a glance. The "Choose a destination" route stays on the page for a destination we no longer cover.

**The page loader:**
- On a slow first visit it showed, then lifted when the first scene was ready.
- Not again in the same visit, never with reduced motion, and never without JavaScript.
- Seen at 1440 × 900 and 390 × 844.

**Marketing and SEO.** Tested with test IDs on a stand-in address (`edventure.test`), with every request to the tag services intercepted:
- **Before a choice:** only Google Tag Manager and the Google tag loaded, with consent denied; the banner showed, with "Cookie settings" in the footer.
- **After "Allow":** Meta, TikTok, LinkedIn and Clarity loaded, consent was granted, and the page view was counted once.
- **A destination page and a lead:**
  - Tag Manager received edv_view_destination, edv_page_view and edv_lead;
  - GA4 received view_destination, generate_lead and the Google Ads conversion;
  - Meta received ViewContent and Lead, and TikTok ViewContent and SubmitForm;
  - no personal details in the data layer.
- **Next visit:** no banner. **On another address** (a preview): nothing loaded.
- **Clean addresses on the host:**
  - /study-in-japan/ opens on Japan, with its title, description and guide;
  - "Book a consultation" goes to the home page's form with Japan chosen, and Back returns;
  - the hero's button goes to /study-in-united-kingdom/;
  - an old /#country/de link moves to /study-in-germany/;
  - an unknown address answers 404 with its own page.
- **Share cards:** 32 cards, 1200 × 630, looked at for Japan, Germany and the site.

**Destination section photos.** Checked with stand-in photos (the home page's Student stories and For parents photos) on Japan, at 1440 × 900 and 390 × 844, in both themes: the home page's layouts, photos loaded and faded in, and nothing past the edge.

**Destination photos** (decision 36):
- All 152 arrived on the upload page, named by place. Each file matched the page's record of its size and dimensions.
- Contact sheets of all 152, with a guide at 45% of the width: the text side stays calm, the day and evening photos match, and no lettering was seen.
- People sizes: face detector, faces kept only when found in both photos of a pair; four drawn head boxes checked by eye.
- `install-photos.js --enlarge`: 152 of 152 installed, no warnings.
- Destination pages in both themes (United Kingdom, Germany, France, India and Japan, at 1,440, 1,024 and 390 px): each section shows its new photo for its theme, no failed requests or script errors, and nothing past the edge. This found the For parents light crop cutting families off; fixed and checked again.
- `node tools/build.js --check` is clean; `node test-logic.js`: 24 pass.

**The privacy notice** (decision 35), served from `dist/` and in the demo:
- axe: no findings, in light and dark themes; nothing past the edge at 1440 × 900 and 390 × 844.
- Linked from the footer, the booking form's note (it opens /privacy.html from destination pages too) and the cookie banner.
- With no tracking IDs it lists only the site's own storage. With test IDs (GTM, Meta Pixel, Clarity) it lists those three, the consent choice and, with "Collect inquiries here" on, the inbox on the host. Nothing else.
- The brand name stays lowercase; the legal name appears once, in the footer.
- Demo: an email and 18 months typed in Settings › Privacy notice showed on its "Open it" page after saving, with links kept inside the preview, and no script errors.
- Checks: a missing email is a warning (and on the Overview's list); a wrong one blocks publishing.

**Tests.** `node test-logic.js`: 24 pass. The privacy notice test covers the page built from the settings, the tools that are set, the legal name once, the three links, the sitemap and the email checks. The marketing test covers:
- IDs, codes and links in their formats, with malformed ones refused;
- head tags with and without a web address, and the brand name in structured data;
- a page per destination (its route, base, title and header preload), clean links, the 404 page and the sitemap;
- two destinations refused on one address;
- share cards for every destination, and the home page description length;
- section photos: both themes, families measured;
- track.js: live address only, consent first, no personal details.

The self-playing hero test and the hero-button test (compositor and script modes) pass as before. `node tools/build.js --check` is clean. `node tools/dist.js` writes 455 files.

# edventure v1.21 verification

**The student guide on every destination page** (decision 33):

- **Checks.**
  - `node tools/build.js --check`: no errors; generated files are up to date. Its first run caught two texts, both rewritten: "the best rooms" (read as a claim to be the best) and a percentage.
  - `node test-logic.js`: 22 checks pass. The new one checks:
    - every destination page (31) has a guide, with at least six topics, three questions, the parents' answers and an emergency number, and a time zone outside Europe;
    - `guides.json` is up to date and nothing from the guides is in `index.html`;
    - every guide is unchecked and listed to check, not blocking;
    - work or after-study text without its official page is refused, as are an unknown time zone and a promise;
    - a destination without a page has no guide online;
    - the time answer for London, Tokyo, Auckland and New Delhi.
  - The US "checked" test now marks the guide checked too.
- **Every destination page** (31, at 1440 × 900 and 390 × 844, reduced motion):
  - the guide, the parents' answers and the questions show;
  - the sections come in order: header, At a glance, route, student guide, campus life, official requirements, parents, questions, planning tools, booking;
  - no sideways scroll and no script errors.
- **Looked at** in light and dark, desktop and phone: the United Kingdom, Australia, India (six cards, three columns), Germany and Europe. The link arrow stays beside its words.
- **The time difference** for twelve cities, including Sydney's and Auckland's summer time ("1:30 am the next day"). An early version was a minute out (2:29 pm), because seconds were left in; fixed and tested. The answer no longer parses a locale date string, which some browsers reject.
- **Loading.** The home page doesn't fetch `guides.json`; pointing at a destination button fetches it once. The demo preview shows the drafts' guides (France: 8 topics, 5 answers, 3 questions).
- **The admin** (local, 1440 px):
  - the Student guide tab shows every topic, which official pages sit beside it, the parents' fields, the questions and Checked today;
  - adding a question works, and an empty one is flagged at once;
  - the checklist lists "Student guide checked by you" as to check;
  - Official sources offer the new kinds, up to ten links.
- **Research sources** (1 December 2026). Each fact sits beside the official page it came from, and most were confirmed in search results from those pages or from universities' international offices:
  - Immigration and government: GOV.UK; Home Affairs, Study Australia and CRICOS; Immigration New Zealand and NZQA; IRCC (Canada.ca); USCIS and Study in the States; the Irish Immigration Service; Make it in Germany; the EU Immigration Portal; service-public.gouv.fr and ameli.fr; the Swedish Migration Agency; Migri; New to Denmark (SIRI); UDI; the Polish Office for Foreigners; the Lithuanian Migration Department; the Cyprus Department of Labour; Identità; the Canton of Zurich; the Ministry of Manpower (Singapore); u.ae; Education Malaysia (EMGS); Study in Japan (JASSO).
  - Recent changes found:
    - Sweden's 15 hours a week for permits from 11 June 2026;
    - New Zealand's 25 hours (from 3 November 2025), and its Short-Term Graduate Work Visa (from 16 November 2026);
    - Germany's 140 days (from 1 March 2024);
    - Denmark's monthly limit and 2025 changes;
    - Spain's 30 hours (2025);
    - Lithuania's 2026 change;
    - the UK Graduate route change for applications from 1 January 2027.
  - What study-abroad sites cover: IDP and Studyportals country guides, and universities' pages for parents.

# edventure v1.20 verification

**The owner's 146 photos, installed** (decision 30):

- **Downloaded and checked.** All 146 came from the upload page with their slots: 78 campus, 52 At a glance, 8 landscapes and 8 cut-outs. Contact sheets were checked by eye: every photo shows its destination and fits its slot, and every cut-out is transparent.
- **Measured.** A face detector (MTCNN), calibrated against the hand-measured photos, found faces in all 138 photos with people. On the five existing hero cut-outs it gives 0.156 to 0.174 against the hand value of 0.167.
- **Installed** with `node tools/install-photos.js <folder> --heads=… --enlarge`: 146 of 146. The 52 At a glance photos and 8 landscapes were enlarged; nothing else was.
- **Checks.**
  - `node tools/build.js --check`: no errors. New warnings are the two cut-outs above 0.18 (the United Arab Emirates and China) and the small heads in Germany's and Norway's At a glance photos.
  - `node test-logic.js`: 21 checks pass. The researched-destinations test now strips the photos from a copy to test pages without photos, and checks that the eight worldwide destinations have every photo.
- **Every destination page** (26 of them, at 1440 px, in light and dark): photos show in the header, At a glance and Campus life, with no route-line stand-ins, broken images, failed requests or script errors.
  - **At a glance.** At first the 3:2 photos were cropped to about 56% of their width, which cut off the second person. With the new cap, the whole photo shows on laptops (880 × 587 px) and phones (390 × 296 px).
  - **The UK page** (no At a glance photos of its own) measures exactly as before.
- **The Destinations menu** shows a photo for all 13 entries.
- **The hero.**
  - On a scratch copy with the United States and Japan switched on, the hero showed seven scenes with seven rail dots, and both new scenes with their landscape and cut-out.

**The self-playing hero** (decision 32; Playwright, 13 scenes):

- **Playing.**
  - At 1440 × 900 the hero is one screen (900 px) and not pinned. It moved to Australia after 8.8 s and to New Zealand after 16.8 s, and the pause button showed.
  - From India's dot it went on by itself to the United Kingdom.
- **Pausing.**
  - With the mouse over the hero, it stayed on New Zealand for 9.5 s.
  - Pressing pause kept it on one scene for 9 s, the button's label changed to "Play the destination slideshow", and pressing again played on.
  - Scrolled away, or with keyboard focus in the hero, it stayed put for 9 s.
- **Reduced motion:** still for 9 s, with no pause button.
- **Phone** (390 × 844, touch): it played by itself, and the rail with its pause button ends above the buttons (592 against 742 px).
- **Five scenes** (a scratch copy): still the compositor mode, pinned (2,484 px of scroll), with no pause button. It didn't move by itself in 9 s and moved with the scroll.
- **Smoothness:** three crossfades at 4× CPU slowdown and 2× density, with 9.2% of frames over 33 ms (worst 67 ms).

**Every destination outside Europe in the hero** (decision 31):

- **The dots and buttons.**
  - With 13 scenes, all 13 dots and the hero buttons work in all three modes (compositor, script, reduced motion), at 1440 × 900 and 390 × 844.
  - Each dot lands on its own scene at 1440 × 900 and 1280 × 720.
  - "Explore destination" opens the right page from Singapore, Japan and India.
  - Before the layering fix, from the eighth scene on, the scenes covered the lower dots (a click on Japan's dot landed on Singapore) and the buttons.
- **Photos.** The last scene's photos load, and there are no script errors.
- **Smoothness** (2× density, 4× CPU slowdown, a mouse-wheel pass through the hero, frames over 33 ms):
  - With five scenes, old and new layering measured 19.0% and 17.6% on average over five alternating passes, so the fix itself costs nothing.
  - 13 scenes measured 22 to 27%, with the same worst frame (83 to 117 ms).
- **Short screens.** At 1280 × 720, the second summary line touches the students' hair in some scenes, as it already does in Australia's.
- **`node test-logic.js`:** 21 checks pass. The owner's-rules test now checks 13 scenes and refuses a 17th.
  - In the admin, all 26 destinations show every photo slot filled, and the Japan Hero scene tab shows the scene.

**Installing photos sent in one go** (`tools/install-photos.js`, on a scratch copy, 12 sample files):

- **Into their slots by name.** Seven went in, including "12_138 - lf-jp-2.jpg" and "IMG lf_sg_2 (upscaled).png". Each destination's file was updated as the admin does it (campus descriptions filled in, given head sizes used), and `index.html` was rebuilt.
- **Shapes and sizes.**
  - A 3:2 photo for a 16:9 slot was cropped around its middle.
  - A 1,536 px ChatGPT-size photo was refused with the size it needs.
  - With `--enlarge`, the same photo was enlarged to 1,672 px.
- **Refused, each with its reason:**
  - a file with no slot in its name;
  - a page header for a destination outside Europe;
  - a replacement for the United Kingdom's hero landscape (hero images are replaced only on request).
- **Measuring.** Photos without a measured head size are listed.
- **The upload page** now saves PNG files over 6 MB as WebP at quality 0.95, keeping transparency, so 138 upscaled photos fit in its 1 GB.

**Inquiries and where each photo goes** (Playwright, on a scratch copy; a stand-in catches what would go to a CRM):

1. **On a computer** (`tools/admin-server.js`):
   - **Set-up.** Collect inquiries switched on and saved. **Any other tool** set up with a webhook address and a shared secret; after saving, the secret is not in the page, only its last characters.
   - **Test lead.** **Send a test lead** worked, and the webhook got "Test Lead edventure" with the secret header.
   - **A visitor's request.** A booking from the site's preview (name, phone, email, destination, level, start, parent) said "Thank you, Ishara." It arrived in the inbox as New, with the nav badge "1 new" and "Sent to 1"; the webhook got it with the secret.
   - **Working on it.** Status set to Contacted; notes saved.
2. **The demo.**
   - **Booking.** With collection on and HubSpot set up, a booking from Preview arrived in the demo inbox.
   - **Nothing sent.** Its "Sent on to" shows what HubSpot would have been sent ("Demo: nothing was sent"); the token appears nowhere on the page.
3. **Online** (`tools/dev/` stand-ins, with a stand-in KV):
   - **Forwarding.** The test lead and a visitor's request reached the webhook with the secret.
   - **Inbox.** The request showed in the inbox; status set to Consultation booked; the CSV export has the row.
   - **Access.** Signed out, the inbox answers 401.
   - **Without the storage**, the admin says "One more step on the host" with the hosting step.
4. **New requests show without reloading:** opening the inbox fetched the request that had just arrived. A refresh never redraws over typing.
5. **Photos.**
   - **Contact sheet.** On the Photos screen, **See where they go** on the United Kingdom draws its page, home hero and menu card. Pointing at the landscape lights its two places, and pointing at the lead campus photo lights Campus life (large), At a glance and the menu picture.
   - **Destination tabs.** Every slot on a destination's Photos and Hero scene tabs has its small map and its words.
6. **Checks.**
   - **Contrast.** The new screens pass WCAG AA in both themes at desktop and phone sizes (lowest 4.70).
   - **Phone width.** No screen scrolls sideways at 390 px. The inbox counters stay in one row on phones.
7. **`node test-logic.js`:** 21 checks pass. New:
   - **"Inquiries: checked, spam kept out, sent to email, Sheets and each CRM, secrets kept":**
     - the hidden field and too-fast requests are spam; bad names, phones and emails name their field;
     - each connector's requests, checked with a stand-in fetch:
       - Resend;
       - a Sheets redirect counts as added;
       - HubSpot: an existing contact (409) is updated, with a note;
       - Salesforce's form;
       - Pipedrive: person, then lead, then note;
       - Bitrix24;
       - the webhook's secret header;
     - a setting that cannot work is never sent; a network error never throws;
     - secrets are masked, kept and removable;
     - spreadsheet formulas are neutralised in the CSV.
   - **"Inquiries online: kept, forwarded, owner only, encrypted settings, flood limit":**
     - the functions with a stand-in KV;
     - no storage → 503 and the set-up note;
     - other origins → 403; spam is not kept;
     - settings are stored encrypted;
     - forwarding after answering;
     - signed out → 401; changes without the admin header → 403;
     - statuses, the CSV, test leads, sending again, delete;
     - the ninth request in ten minutes → 429.

**The organized admin** (Playwright, on a scratch copy):

1. **The menu** has four labelled groups, and Photos shows how many photos are still to add.
2. **Find.** **/** focuses the box, "kyoto" finds Japan, and Enter opens it and clears the box. "parents" finds the home page part and its section.
3. **Breadcrumbs:** *Destinations › Japan › Checklist*, then *› Photos*.
4. **Ctrl+S** saves a changed introduction.
5. **The Destinations list:**
   - it shows 13 rows with Europe's 18 countries folded, and 31 when unfolded (focus stays on the toggle);
   - New Zealand's Booking form switched off and Undone is back on.
6. **Many photos at once** (eight files):
   - named files went to Japan (campus life 1 and 2, the landscape) and Germany (At a glance day and evening);
   - four measuring windows opened, titled like *1 of 6 · lf-jp-2*;
   - an 800 px photo was refused with the size it needs;
   - an unnamed photo and a replacement UK hero landscape waited in the tray, each with its reason;
   - the unnamed one, placed as Japan's city life, made three campus photos;
   - starting descriptions were filled in.
7. **The same in the demo and online.** In the demo, Singapore got two campus photos (one PNG, converted once) and its daytime At a glance photo. Online, the same three were saved on the `content-drafts` branch, and `main` was untouched.
8. **Earlier tests.** The v1.18 admin test, the v1.19 demo and online tests all pass. Every admin screen passes WCAG AA contrast (lowest 4.70).


**All 26 new destinations switched on** (the owner's request):

- **Every page.** All 31 destination pages open with their heading, with no errors and no sideways scroll, at 1440 and 390 px in both themes.
- **Menu and footer.** The Destinations menu is the compact list. The phone menu lists the 18 European countries under Europe. The footer lists the 13 top-level destinations. Compare scrolls along its route.
- **Not checked.** This session's network can't reach the government sites, so the 32 official links were not opened, and no checked date was filled in.
- **Shown in the admin.** Unchecked links and facts appear in the Overview's "Before the site goes public" list and under the "To check" filter, and don't block publishing.
- **`node test-logic.js`:** 19 checks pass, including "Researched destinations: live, to check before the site goes public, pages without photos".

**The photo prompt page** works at 1366 and 390 px in both themes, with no errors and no sideways scroll: the brief and seven prompts for a worldwide destination, six for a European one. Copy and the tick list work.

**Before the switch-on (drafts):**

**The live site is unchanged**, because the 26 new destinations are drafts. Before and after, compared across six pages (home and the five destination pages) on desktop and phone, in light and dark themes:

- all 24 full-page screenshots are pixel-identical;
- the text and markup snapshots match.

**With every new destination switched live** (a scratch copy):

- **Pages without photos.** The United States page opens on route lines and nodes on Slate. At a glance has a route-line mark instead of a photo. No page has a sideways scroll at 1440 px or 390 px.
- **European countries.** Germany's page uses Europe's landscape and links back to Europe. The Europe page lists all 18 countries in two columns.
- **Menus.** The Destinations menu turns into a compact three-column list, with the European countries in one row under Europe. The phone menu lists the European countries under Europe.
- **Footer.** It lists the 13 top-level destinations, without the European countries one by one.
- **Compare.** The route scrolls sideways.
- **No errors** on any page.

**The admin, end to end** (Playwright, on a scratch copy with `tools/admin-server.js`). The v1.18 test still passes, with Estonia in place of Ireland, which is now one of the drafts. New in v1.20:

1. **Filters.** Drafts shows 26, and Europe with Drafts shows 18. While filtered, the order arrows and dragging are off. A search for "kyoto" finds Japan, with the cursor kept in the box. "zzz" shows "No destination matches" and a link that clears the filters.
2. **Japan, not ready yet:**
   - its line says "2 things to do before going live";
   - its Live switch opens "Japan isn't ready to go live yet", listing the two unchecked items, and offers its checklist;
   - on the checklist, Switch live is unavailable and says why.
3. **Checking makes it ready.** After "Checked today" on both official sources and on the facts, the checklist says "Ready to go live". Switch live makes it live in the drafts, with Japan in the site data and the footer.
4. **Help remembers.** It stays closed after a reload once closed. "What each switch does" starts closed.
5. **"Switch live anyway".** Korea goes live with its checks undone, its two problems block publishing, and Publish is unavailable.
6. **The wizard** lists what is still needed before going live, then opens the new destination's checklist.

No page errors. The one 409 is the conflict the test sets up on purpose.

**Online** (`tools/dev/` stand-ins): the v1.19 online test passes unchanged. Malaysia, checked and switched live from its checklist, is live on the `content-drafts` branch with its `index.html` rebuilt, and `main` is untouched until Publish.

**The demo** (served as plain files): the v1.19 demo test passes, with no native dialogs and no errors. In the demo, Singapore checked and switched live shows its page in the preview, with the route-line header and its place in the menu.

**Contrast.** Every admin screen, including the new checklist, filters and help, passes WCAG AA in both themes at desktop and phone sizes. The lowest is 4.70.

**`node test-logic.js`:** 19 checks pass. New:

- **"Researched destinations: hidden drafts, checks before going live, pages without photos".**
  - Every draft is hidden, and every researched visa link is on an official domain.
  - Unchecked sources are notes, not blocking. Switching the United States live makes them block.
  - Once checked, it goes live without photos: in the menu, Compare, tools, booking and its page, with no hero scene.
  - A long list of destinations is shortened in the description.
- **European countries** now uses the real Ireland draft, and checks that the footer leaves European countries to the Europe page.

**Sources for the research** (official pages are listed in each destination's file):

- Where Sri Lankan students study abroad:
  - ICEF Monitor, https://monitor.icef.com/?p=44843
  - WENR, https://wenr.wes.org/?p=25802
  - Open Doors fact sheet for Sri Lanka, https://opendoorsdata.org/wp-content/uploads/2024/12/OpenDoors_FactSheet_SriLanka_2024.pdf
  - Friedrich Naumann Foundation, https://www.freiheit.org/sites/default/files/2025-08/sl-migration_8.pdf
- Switzerland, student visa checklist of the Swiss embassy in Colombo: https://www.dfae.admin.ch/content/dam/countries/countries-content/sri-lanka/en/visa-requirements-student_EN.pdf
- Hungary, the EU Immigration Portal: https://home-affairs.ec.europa.eu/policies/migration-and-asylum/eu-immigration-portal/student-hungary_en

---

# edventure v1.19 verification

**The online admin, end to end**, with Playwright against the stand-ins in `tools/dev/` (a git-backed GitHub and the host's functions serving `dist/`):

1. **Signed out:** only the sign-in screen shows.
2. **Another GitHub account:** turned away, with no session made.
3. **The owner signs in.** The session cookie is HttpOnly, Secure and SameSite=Strict, and the token never appears in the page. The drafts branch is created from `main`.
4. **A switch saves a draft commit.** The drafts branch gets the change with `index.html` rebuilt; `main` is untouched.
5. **Two At a glance photos uploaded.** The supplied JPEG is stored byte for byte, the 960 px copy is WebP, and the thumbnails show.
6. **A change made elsewhere on the drafts branch** brings up the conflict dialog, and the newer version loads.
7. **Publish** makes one commit on `main`: content, photos and a rebuilt `index.html`. The drafts branch then equals `main`, and the history lists the version.
8. **Put an earlier version back:** a draft with the old content, and `main` is unchanged. **Throw away drafts:** the drafts branch equals `main`.
9. **New site code on `main` while a draft waits:** the drafts branch catches up (its parent is `main`) and keeps the draft.
10. **The repository guard** refuses:
    - another repository (403);
    - a path with `..` (403);
    - a change without the admin header (403);
    - signing out without it (403).
11. **The session expires during an edit:** the sign-in screen shows, and after signing in the unsaved text is back on its page.
12. **Sign out:** the session ends.

No page errors.

**Hero photos online.** A new destination's photos all went through the browser:

- The 2,752 px landscape became 2,048 × 1,143 and 1,600 px WebP copies, with a colour placeholder.
- The transparent cut-out became 1,536 and 1,296 px WebP copies: transparent corners, a fully solid figure, head share 16.7%.
- A PNG campus photo was converted once to WebP at 2,000 px, plus the 828 px card copy.

Switched live with its hero on, the drafts `index.html` has six scenes.

**`node test-logic.js`:** 18 checks pass. New ones:

- **The sign-in seal:** another secret or a changed cookie is refused, only `ADMIN_GITHUB_LOGIN` is accepted, and an expired session is refused.
- **The guard:**
  - signed out (401);
  - another repository, outside the repository, or dot segments (403);
  - a change without the header or from another site (403).

**The demo, served as plain files** (as the preview host serves it):

- Opens with its notice.
- A switch shows in the preview (Canada leaves the Compare route).
- A new destination with a hero landscape and a cut-out appears as a sixth scene in the preview, with the photo from the demo. The preview's theme switch works, and the destination's page opens in the preview.
- Drafts survive a reload.
- Remove, put back, throw away and leave-without-saving all ask in the page. No browser dialogs appeared.
- Publish and history work, "start again" clears everything, and the settings screen opens at `#site-settings`.
- The measuring window shows the uploaded photo, at its full 3000 × 2000.
- No page errors and no failed requests.

**Fixed on the way:**

- `confirm()` questions are ignored by the preview host: all of them are now in-page dialogs.
- The measuring window's photo did not show in the browser-only modes: a version marker was added to an address made in the browser.
- The preview briefly asked for demo photos by their file names.

**Online and on-computer suites re-run** with the in-page dialogs: all steps pass. Signing out with unsaved changes now asks first.

**Other checks:**

- The admin on a computer still works on every screen, with no errors.
- `node tools/build.js --check` passes, and `tools/dist.js` builds the deploy folder (89 files).

# edventure v1.18 verification

- **Phase 1, no visible change.** Full-page screenshots of the home page and all five destination pages were taken at 1440 × 900 and 390 × 844, light and dark (24 in all), scrolling each page so every photo loads.
  - Against v1.17 they are pixel-identical, and the visible text and page titles match.
  - After phase 2 the only difference is sub-pixel anti-aliasing on the Compare route line (at most 39 of 255 on about 550 pixels).
  - Markup differences are intended: `#country/europe` links, scene variables inline, `--n` on the switcher.
- **Hero.** Compositor, script-fallback and static modes pass with the five real scenes and with seven test scenes. Script mode reaches each of the seven in order. Rail clicks work.
- **Switches,** on a scratch copy with test destinations: two extra non-European ones, a European country, a paused one and a draft.
  - Each switch removes the destination from its own place only. Page off also takes the menu and hero entries off.
  - Paused hides it everywhere and its address shows the note. A draft is invisible.
  - The European country is listed under Europe in the menus and on the Europe page, follows Europe in every list, links back to Europe, and never appears in the hero.
- **23-size sweep,** with seven scenes and eight Compare stops: no sideways scrolling, no clipped text, no controls under 24 px and no text under 12 px.
  - Fixed on the way: the long Compare picker widened the page on phones; the seven-dot rail touched the buttons at 320 × 568.
- **`node test-logic.js`:** 16 checks pass. The 11 tool checks, plus content passes every rule, the build is up to date and repeatable, every switch and pausing, European countries, and the owner's rules (Europe lock, seven scenes, brand name, claims, official links).
- **Admin, end to end** (Playwright, scratch copy):
  - a switch by keyboard;
  - the add-a-destination wizard by keyboard;
  - an unofficial visa link blocked, then cleared by adding the official domain in Settings;
  - five photos uploaded and measured; the supplied JPEGs kept byte for byte;
  - a new destination's hero landscape and cut-out (head 16.7% of the width), with its hero switch on: the home page builds six scenes;
  - a capital-E brand name and a promise flagged inline;
  - replacing the UK hero asks for the typed name; Europe's hero refused by the admin and the server;
  - an 800 px photo refused; a change without the admin header refused (403);
  - publish (a version in history); put an earlier version back (exactly that content); throw away drafts;
  - a file changed elsewhere: the conflict dialog appears and loads the newer version.

  Fixed on the way: JPEGs were re-encoded (now kept as supplied); restoring a version left destinations added after it; "load the newer version" showed stale text.
- **Admin contrast,** every text on 20 screens, light and dark, laptop and phone: lowest 4.70:1, all AA.
- **Admin layout,** 7 sizes from 320 to 2560 px, 20 screens: no sideways scrolling. The only targets under 24 px are links inside sentences ("Fix this", "Go there"), which WCAG 2.5.8 allows.
- **Single-file preview** (`build-preview.js`): every photo on the home page and the UK and Europe pages is embedded and shows offline, with no errors.

# edventure v1.17 verification

- **Compare destinations, before and after.** Checked at 1440 × 900, 1024 × 768 and 390 × 844, in light and dark, with a start month picked.
  - All content is unchanged.
  - The board grows from 510 to 658 px at 1440 px and from 847 to 1,049 px on phones. The whole section grows from 1,055 to 1,224 px at 1440 px.
  - No overlap or wrapping problems were found.
- **23-size sweep.**
  - No sideways scrolling, no clipped text, no controls under 24 px and no text under 12 px.
  - The only notes are the Student stories filter pills inside their own sideways strip on phones held sideways, unchanged since v1.10.
- **No colour or text changes,** so contrast is unchanged from v1.16.

# edventure v1.16 verification

- All five destination pages (UK, Australia, New Zealand, Canada, Europe) at 1440 × 900 and 390 × 844, light and dark: correct titles and headings, the switcher marks the current destination, four route steps, the navigation bar is dark over the hero, no console errors or failed requests. `#europe-plan` from the home page's Europe scene lands on the Europe route section with focus on its heading.
- People scale: the "At a glance" photo draws heads at 182 px on desktop (hero 181) and 73 px on phones (hero 73) for every country; the mosaic's large tile is 520 px tall at most (lead photos' heads 130 to 172 px).
- Contrast of every text box not on a card (hero, At a glance, booking panel), 1440, 1024 and 390 px, both themes: body text 5.55:1 or more, headings 3.82:1 or more (large text). Fixed on the way: a decorative dot behind the panel heading (removed), the journey line over bright sky (now on a dark pill), the panel paragraph over dashed lines (white text, fainter lines), the hero grade on phones (deeper).
- 23 screen sizes × 3 pages: no sideways scrolling, clipped text, controls under 24 px or text under 12 px. Home page hero modes, regression and `node test-logic.js` (11 of 11) pass.


- Every image request succeeds (laptop 1× and 2×, phone 3×, light and dark); each screen loads the new 2,000 px files for the replaced sections; the UK page header uses `lf-uk-2-2000w.jpg`. No broken images or console errors.
- People scale: For parents keeps its photos (heads 182 px at 1440 × 900, equal to the hero's 181 px). UK gallery photo 2 head share re-measured at .25.
- Longer fades checked on screenshots in both themes: no visible start, end or band. Contrast of every text box on a photo section, 1440, 1280 and 1024 px, both themes: lowest 4.66:1 (For parents accent, light), all AA; the longer fades raised every reading slightly.
- 23-size sweep clean; hero compositor, script-fallback and static modes pass; whole page, a country page, the Europe guide and all six tools show no errors; `node test-logic.js` 11 of 11; the preview builds and runs.


- Each enhanced upload matched its slot (thumbnail difference 3 to 5 against 40 or more for any other slot), at the same size, with no shift in framing, so people scale is unchanged. Sharpness (Laplacian spread) went up 4% to 37% for six photos and down 7% for `book-light`, which was not installed. Faces, hands and clothing compared at 100%: unchanged.
- Contrast of text on the light photo sections: unchanged (lowest 4.60:1, Book a consultation).


- Files loaded, light mode, before and after: a 1440 px laptop at 1× loaded the 960 px copies for Why edventure, Starting point, Student stories and For parents (now the full-size files); a phone at 2× loaded the 960 px copies for all five photo sections (now full size); 2× laptops and 3× phones already loaded full size and still do. At 100% the Why edventure photo now shows individual hair strands, leaf edges and window frames.
- `stories-light` and `stories-dark` are byte-for-byte the supplied files.


- Hero cut-outs measured against v1.11 at 1440 × 900, 1280 × 800, 1024 × 768, 1920 × 1080, 768 × 1024, 390 × 844, 320 × 568 and 844 × 390: every one is 12% wider (1440: 973 → 1,090 px; phone: 390 → 437 px). The top of the tallest head stays below the scene copy by 14 px or more (1280 × 800: 14 px; 1440 × 900: 21 px; phones 58 to 195 px).
- Section photos follow the larger standard: Starting point light 933 of 1,099 px tall (was 830), For parents light 803 of 851 px (was 714); phone photo bands about 12% taller with faces clear of the cards in both themes.
- Contrast of every text box on a photo section: lowest 4.60:1 (unchanged). 23-size sweep clean. Hero compositor, script-fallback and static modes pass; no console errors; `node test-logic.js` 11 of 11.
- Hero smoothness (2× density, 4× CPU slowdown, four alternating runs; this machine was noisier than for earlier runs): frames over 33 ms v1.11 33, 20, 15, 18; v1.12 28, 27, 10, 23; longest frame v1.11 67 to 100 ms, v1.12 67 to 83 ms. No clear change.


Checked in headless Chrome at 1440 × 900, 1280 × 800, 1024 × 768 and 390 × 844, light and dark, plus the 23-size sweep.

- Section photos on desktop: Why edventure, Student stories, Book a consultation and For parents (dark) span the full section height; Starting point (light 830 of 1,099 px, dark 694 px) and For parents light (714 of 851 px) keep the people-scale height. People are drawn at the hero's scale or smaller everywhere (photo heights equal or below `--ph`).
- Fades inspected at 100%: no visible start line, end line or band in either theme; the Starting point photo now dissolves over about 315 px at its top.
- Contrast of every text box that sits on a section (not a card), measured pixel by pixel with the text hidden, 1440, 1280 and 1024 px, both themes: lowest 4.60:1 (Book a consultation step text, light, unchanged from v1.8); headings, ledes and notes 4.7:1 or more (light) and 8.8:1 or more (dark).
- Scrolling through the photo sections (Why edventure to Book a consultation, 2× density, 4× CPU slowdown, five alternating runs): frames over 33 ms v1.10 2, 6, 4, 7, 5; v1.11 6, 8, 8, 10, 12; longest frame 50 to 67 ms against 67 to 83 ms. The larger, full-height photo layers cost a few more slow frames per pass. A trial with a moving edge mask was slower still (17 to 19) and was dropped.
- 23-size sweep: no sideways scrolling, clipped text, small controls or tiny text. Hero modes, the whole page, a country page, the Europe guide and all six tools: no console errors. `node test-logic.js` passes all 11 logic tests.


Checked in headless Chrome at 1440 × 900 and 390 × 844 (light and dark), plus the 23-size sweep.

- Sample stories show by default with the note, the "Sample story" tag and "Sample" in every list entry; the list is named "Sample student stories" for screen readers. Filter (six pills, one swipeable row on phones), previous/next and the Europe filter ("Showing 1 story from Europe.", journey "Kurunegala to Berlin, Germany", link "Explore Europe") work.
- One real story with a `consent` date replaces all samples (no note, no tag, no filter for one destination, the real lede). `SHOW_SAMPLE_STORIES = false` brings back the "coming soon" panel. No console errors in any case.
- Photo slot, checked with a stand-in image in the test browser only: on desktop the cut-out stands in the arch beside the words and the small avatar is not repeated; on phones the arch is hidden and the photo fills the round avatar. Samples show the dashed outline.
- How it works: the four "You leave with" boxes measure 86 px tall and share one width and top at 1440 and 1024 px (four and two columns); on a 390 px phone all four are 86 × 298 px. The route still runs through the four node centres.
- Starting point: the curved route runs exactly from the first node's centre to the third's (1440 px: 159 to 659 px, nodes at 159, 409 and 659 px, all on one line) and draws in on each tab switch; pointing at a decision fills its node in both themes. On phones the route runs down the left and stops at the last node (How it works too).
- 23-size sweep: no sideways scrolling at any size (the filter pills scroll inside their own strip), no clipped text, no control under 24 px, no text under 12 px.
- Stories background: `stories-light` in light mode and `stories-dark` in dark mode (960 px copies at 1× on desktop and phones), each fading in once loaded, at 1440, 1280, 1024, 768 and 390 px. Worst-case contrast of the text on the section (eyebrow, heading, lede, sample note, story list), measured pixel by pixel on screenshots with the text hidden: light 5.26:1 (sample note, 1440), 5.30 to 5.50:1 elsewhere; dark 8.83:1 or more.
- Hero compositor, script-fallback and static modes pass; whole page, a country page, the Europe guide and all six tools on desktop, phone and dark show no console errors; `node test-logic.js` passes all 11 logic tests; the preview builds.

# edventure v1.9 verification

Checked in headless Chrome at 23 screen sizes (320 × 568 to 2560 × 1440, tablets portrait and landscape, phones held sideways), light and dark themes, with reduced motion, touch emulation and throttled networks.

- Slide indicator: five 5 px dots on a vertical hairline at the right edge, 24 × 120 px, in compositor, script-fallback and static modes; the current scene's dot is lime and the fill follows the scroll. Each dot is a 24 px button. It never touches the title, copy, buttons or navigation at any of the 23 sizes (on narrow phones it sits below the copy).
- Image loading (one visitor scrolling through the hero at a normal pace, then down the page; cache off):
  - 10 Mbps, 70 ms: first scene on screen at 0.83 s (v1.8 1.27 s) on a 2× laptop, 0.72 s (v1.8 1.00 s) on a phone; time any on-screen photo was still loading 0.7 s (v1.8 1.2 s) and 0.5 s (v1.8 0.9 s).
  - 4 Mbps, 150 ms: first scene at 2.06 s (v1.8 3.62 s) on a laptop, 1.69 s (v1.8 2.55 s) on a phone. The other scenes now arrive one after another instead of all at once; a scene not yet loaded shows its colour placeholder, never a black frame.
  - Theme switch at 4 Mbps: the dark photo shows 85 ms after the click when the pointer has been over the switch (v1.8 2.4 s); 2.2 s on a straight tap (v1.8 2.5 s).
- Smooth scrolling: three wheel notches glide across about 25 frames instead of stepping, and the hero still settles on the next scene. The End key mid-glide takes over and reaches the bottom; a wheel over an open dialog leaves the page still; with reduced motion the page scrolls natively.
- Student stories: the shipped page shows the honest "coming soon" panel in both themes and on phones. With clearly marked sample data injected into the test browser only: the filter (counts, live status "Showing 2 stories from the United Kingdom."), previous/next (focus stays on the button, status announced), arrow keys across the list, and the destination link all work.
- Responsive sweep: no sideways scrolling at any size (v1.8 could be nudged 5 to 25 px between 568 and 1280 px wide), no clipped text, no control smaller than 24 × 24 px, no text under 12 px. Phones held sideways show the hero buttons on screen.
- Hero smoothness (2× pixel density, 4× CPU slowdown, one wheel pass through all scenes, six alternating runs each): frames over 33 ms v1.8 10, 4, 10, 12, 11, 11 (median 10.5); v1.9 6, 9, 12, 12, 22, 6 (median 10.5); longest frame v1.8 67 to 100 ms, v1.9 50 to 83 ms. With the glide the same pass takes more frames (160 against 135) and about 1.6× the script time, because the glide moves the page in every frame of a gesture. v1.9 with the glide switched off: 14, 8, 9, 12, 9, 8.
- Hero compositor, script-fallback and static modes pass: all five scenes reached, rail clicks travel to Europe and, in static mode, switch to New Zealand; no console errors.
- Whole page, a country page, the Europe guide and all six tools on desktop, phone and dark: no console errors. Compare keyboard and live-region checks pass. `node test-logic.js` passes all 11 logic tests. The single-file preview builds and runs with no errors (hero photos, stories panel and section photos all load).

# edventure v1.8 verification

Checked in headless Chrome at 1440 × 900, 1280 × 800 and 390 × 844, light and dark themes, with reduced motion.

- Book a consultation loads `book-light` in light mode and `book` in dark mode (the 960 px copies on phones). Worst-case contrast of the light-mode text against the photo and wash, measured pixel by pixel across every text box with decorations hidden: step descriptions 4.61:1 (1440), 4.69:1 (1280), 4.88:1 (phone); headings and step titles 10.8:1 or more. Dark mode unchanged.
- For parents, light mode: the new photo's people measure 162 px against the hero's 162 px at 1440 × 900, and equal to the hero on tablet and phone; faces sit clear of the caption chip.
- Hero compositor, script-fallback and static modes still pass; whole page, a country page, the Europe guide and all six tools show no console errors; `node test-logic.js` passes all 11 logic tests; the preview builds.

# edventure v1.7 verification

Checked in headless Chrome at 1440 × 900, 1280 × 800, 1920 × 1080, 1024 × 800, 820 × 1180, 390 × 844, 360 and 320 px wide, light and dark themes, with reduced motion and touch emulation.

- Images: every slot loads its new file in both themes with no missing files or console errors (11 section backgrounds and their phone copies, 12 gallery photos in both sizes, 5 cut-outs at 1296 and 1536 px). Corners and hands checked at 100%; two photos noted in `docs/PROJECT-CONTEXT.md` for regeneration.
- Hero: each scene shows its new cut-out over the v1.3 landscape (Europe at night in dark theme). Compositor, script-fallback and static modes work (script mode reaches all five scenes; rail clicks travel to Europe and, in static mode, switch to New Zealand). Smoothness (2× pixel density, 4× CPU slowdown, three alternating runs): frames over 33 ms v1.6 9, 12 and 12, v1.7 8, 12 and 8.
- People scale against the hero (162 px at 1440 × 900, 137 px at 820 px, 65 px at 390 px): Why edventure 159, Starting point 154 (light) and 162 (dark), For parents 146 and 151 px on desktop; equal to the hero on tablet and phone. Destination headers draw heads at about the hero's size; the photo viewer shows New Zealand 3 (the tightest close-up) at 577 × 325 on desktop and 231 × 130 on a phone.
- Starting point on phones: faces in all three tabs, both themes, sit above the panel.
- Whole page, a country page, the Europe guide and all six tools on desktop, phone and dark: no console errors. Compare keyboard and live-region checks pass. `node test-logic.js` passes all 11 logic tests. `node build-preview.js` builds the preview.

# edventure v1.6 verification

Checked in headless Chrome at 1440 × 900, 1280 × 640, 1024 × 800, 820 × 1180, 390 × 844, 360 and 320 px wide, light and dark themes, with reduced motion and with touch emulation.

- People scale: head heights measured against the hero cut-outs (160 px at 1440 × 900, 134 px at 820 px wide, 64 px at 390 px). Why edventure, Starting point and For parents now match within about 5% in light theme on desktop, tablet and phone (measured on screenshots at 1440 × 900: Starting point about 165 px, For parents about 150 px). In dark theme the Why and For parents photos are held by their section height, so their people are slightly smaller (148 and 135 px), never larger. The destination page's top photo on a phone is drawn 320 px tall (heads about 64 px), fading into the card.
- Compare: 1,441 → 1,038 px tall at 1440 × 900, 1,550 → 1,060 px at 1024 × 800, 2,140 → 1,493 px on a phone. Picker, swap, level switch and start-month planner work as in v1.5; header links have full names for screen readers; month buttons stay at least 24 px wide from 360 px up.
- Slide indicator: in compositor, script-fallback and static (reduced motion) modes the indicator sits centred under the hero buttons with at least 12 px between them (desktop, phone and a 1280 × 640 laptop). The fill follows the scroll, and clicking the third node travels to New Zealand and marks it current. It is hidden on very short landscape screens, as the rail was.
- Hero performance (2× pixel density, 4× CPU slowdown, one wheel pass through all scenes, three alternating runs each): v1.5 10, 11 and 11 frames over 33 ms, v1.6 7, 9 and 11. Layout 5 to 11 ms in both.
- Whole page, a country page, the Europe guide and all six tools on desktop, phone and dark: no console errors or warnings. `node test-logic.js` passes all 11 logic tests. `node build-preview.js` builds the single-file preview.

# edventure v1.5 verification

Checked in headless Chrome at 1440 × 900, 1024 × 800, 390 × 844, 375, 360 and 320 px wide, light and dark themes, with reduced motion and with touch emulation.

- Hero: every scene shows its v1.3 landscape and cut-out (Europe at night in dark theme), on desktop and phone. The scene markup and phone crops match v1.3 line for line. Compositor mode, script fallback (scroll timelines reported unsupported: uk, au, nz, ca and europe in turn, rail click to Europe) and static mode (reduced motion, rail click switches in place) all work, with no console errors and no missing files.
- Hero performance (2× pixel density, 4× CPU slowdown, one wheel pass through all scenes, six alternating runs of v1.4 and v1.5): the same within run-to-run noise. Frames over 33 ms: v1.4 7 to 14, v1.5 7 to 20 (the 20 was a first run; the rest 7 to 12). Layout 3 to 17 ms in both.
- Image import tool, run on a copy with the v1.4 originals: it skips `hero/` and `students/`, writes the background and gallery files, and leaves every `scene-*` and `students-*` file unchanged.
- Compare: the route picker replaces the older pick on its own side; Swap sides flips the columns; the Bachelor's/Master's switch changes the course length row; picking a start month shows the next typical intake. For example, March gives Canada September (some courses May) and Australia July; October gives the UK September (some courses January) and Australia February. No photos and no one-sided coloured edges in either theme.
- Compare accessibility: table with row and column headers, picker and month buttons with pressed states, focus stays on the chosen month after the table updates, the live region announces each change, visible focus rings, no animation with reduced motion. Month buttons are at least 24 px wide from 360 px up; at 320 px the month row scrolls inside its box and the page does not scroll sideways.
- Whole page, a country page, the Europe guide and all six tools on desktop, phone and dark: no console errors or warnings and no missing files. `node test-logic.js` passes all 11 logic tests. `node build-preview.js` builds the single-file preview.

# edventure v1.4 verification

Checked in headless Chrome at 1440 × 900 and 390 × 844, light and dark themes, after importing the image pack.

- Every image slot loads its new file with no missing images and no console errors: section backgrounds in both themes, all hero scenes (including Europe at night in dark theme), the students cut-outs, the destination gallery, a country page and the photo dialog (which loads the 1672 px file).
- Text stays on the solid part of each fade or on a card with the new pictures, at desktop width and on phones. Phone hero crops keep each landmark in view.
- Hero performance (2× pixel density, 4× CPU slowdown, mouse off, alternating runs of v1.3 and v1.4): the same within run-to-run noise. Frames over 33 ms: v1.3 40 and 48, v1.4 56 and 41. Main-thread paint 2 to 6 ms, layout 0 ms.
- All 16 section effect checks (parallax in compositor and script modes, pointer depth, tilt, magnetic buttons, tab preview, compare cross-fade, reduced motion and touch) and the v1.2 interaction checks still pass. `node test-logic.js` passes all 11 logic tests.

# edventure v1.3 verification

Checked in headless Chrome at 1440 × 900, 1100 × 900, 1920 × 900 and 390 × 844, light and dark themes, with reduced motion and with touch emulation.

- Full-bleed backgrounds fade into the section colour in light and dark themes, at desktop widths and as bands on phones. Text sits only on the solid part of each fade or on its own card.
- Dark theme switches every theme-specific picture, including the hero's Europe night scene, and loads the dark background files.
- Scroll parallax runs from a scroll timeline; with scroll timelines switched off, the script fallback moves the backgrounds instead.
- With a mouse: backgrounds follow the pointer, promise cards tilt, section buttons lean towards the pointer, pointing at a Starting point tab previews its background and leaving the tabs restores it, hovering a compare card highlights its landscape.
- Reduced motion: no parallax, no pointer effects, no scroll animation. Touch screens: no pointer effects.
- Compare: picking a new destination cross-fades both landscapes and updates their labels.
- Hero performance (2× pixel density, 4× CPU slowdown, one pass through all scenes, alternating runs of both versions): the same as v1.2 within run-to-run noise. Frames over 33 ms: v1.2 33 to 41, v1.3 29 to 49. Main-thread paint stays under 5 ms and layout at 0 ms in both. Background scroll animations run only for sections near the viewport, so the hero does not pay for them.
- The sections after the hero cost more to draw than v1.2 in this test browser, which renders without a GPU; the extra time is in drawing the large photos, not in page scripts, layout or paint.
- All v1.2 interaction checks below still pass, and `node test-logic.js` passes all 11 logic tests.

# edventure v1.2 verification

Checked in headless Chrome at 1440 × 900 and 390 × 844, light and dark themes, and with reduced motion.

- No console errors or warnings across the homepage, a country page, the Europe guide and the dialogs.
- Hero, compositor mode: scenes crossfade from the scroll position, rail click travels to the chosen scene, scrolling stops settle into a full scene.
- Hero, script fallback (scroll-driven animations switched off): rail travel and scene switching work.
- Hero, reduced motion: not pinned, rail switches scenes in place.
- Hero performance at 2× pixel density with a 4× CPU slowdown, one pass through all scenes: dropped or partly drawn frames 133 → 72, main-thread paint 372 ms → 4 ms, layout 267 ms → 0 ms, checkerboarded frames 3 → 0.
- Starting point tabs: mouse and arrow keys (Home and End too), panel content and tool buttons.
- How it works: step tools open the right dialogs.
- Compare: choosing a third destination replaces the older card, status text announces the pair.
- For parents: one answer open at a time, and the family consultation link ticks "I’m a parent or guardian".
- Booking form: name and phone validation with inline errors, summary panel, saved summary includes every field. A country page's call to action preselects that destination.
- Navigation scroll-spy, mobile call-to-action bar (shown after the hero, hidden at the form) and no horizontal overflow at 390 px.
- `node test-logic.js`: all 11 logic tests pass.

Not covered: Safari and Firefox on real devices, a real GPU, and screen-reader walkthroughs.
