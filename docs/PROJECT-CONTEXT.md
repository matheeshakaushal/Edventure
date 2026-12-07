# edventure website: project context

This file is the project's memory. Read it, with `CLAUDE.md`, at the start of every session. Add to the decision log and open questions when something is decided, so the next session knows.

Current version: **1.22** (December 2026).

## What this is

edventure is a study-abroad consultancy for students and families in Sri Lanka. The website helps them decide where and how to study abroad, and book a free consultation. Live destinations: United Kingdom, Australia, New Zealand, Canada and Europe, plus 26 researched in v1.20 (decisions 26 and 27): eight worldwide and eighteen European countries under Europe.

- Legal company name: **Edventure (PVT) Ltd**, used only in the footer ("Edventure (PVT) Ltd · Sri Lanka"). Everywhere else the brand is lowercase **edventure**.
- Source of truth for the look: *edventure Brand Guidelines, Edition 2.0* (PDF, supplied by the owner). `CLAUDE.md` holds the rules in short form.
- Code: the private GitHub repository `matheeshakaushal/Edventure`, branch `main`. It is a static site. Since v1.18 its content lives in `content/` and `node tools/build.js` writes it into `index.html`; the output is committed, so the site still runs with no build step. The owner edits content in the admin (`admin/`, `node tools/admin-server.js`).
- No public hosting has been set up yet.

## Owner's requests and decisions, in order

1. **Brand guide 2.0 governs everything.** Colours Crimson #E7474B, Lime #B8D856 and Slate #252B31. White text goes on Deep Red #C92F3C, never on Crimson, because white on Crimson fails contrast. Sora 600–700 for headings and DM Sans for body. Route-line motifs (lines and nodes). WCAG 2.2 AA.
2. **v1.0 brief.**
   - The hero must animate smoothly and have a scroll indicator.
   - Improve the navigation bar.
   - Light and dark mode get a matching toggle switch (sun and moon).
   - Every other section should be creative and detailed, with animation and interaction, a unique and smooth experience, consistent design and on-brand.
   - Write the copy as a senior content writer and education consultant would.
3. **Feedback on v1.0.**
   - Remove the horizontal scroll-progress bar from the navigation.
   - Keep the hero scene indicator minimal and understated.
   - Fix the lag when hero scenes switch.
   - **Never mention AI-generated images anywhere**, on the site or in the docs.
   - Organise the sections after the hero, reduce the large text sizes, and keep them compact but interactive.
   - Images must follow the guide's photo styles.
4. **Own repository.** The owner asked to build "the same way as the gallio portal": a regular Claude Code session on its own GitHub repository. That is why the repository above exists.
5. **Legal name.** The footer says "Edventure (PVT) Ltd". The earlier "Eduventors (Pvt) Ltd" is wrong.
6. **v1.2.** Restructure everything after the hero from a marketing point of view, more customer-oriented. Fix hero lag again. The cause was found and fixed, and the rules are under "Hero performance" in `CLAUDE.md`.
7. **v1.3.**
   - Photos must not sit in boxes. They go behind the content as full-bleed backgrounds that fade into the section colour.
   - Make the page more responsive to the mouse, with parallax.
   - Keep current parts that already match.
   - The owner also asked for an on-brand prompt pack for ChatGPT and Nano Banana. It should give natural, photographic, highly detailed results: `docs/image-prompts.md`.
8. **v1.4.**
   - The owner supplied an image pack, "1. Eduventor images.zip", with all 34 slots.
   - The pack was imported with `tools/import-images.py`, and every stand-in was replaced.
   - The PNG originals are not in the repository. Keep that zip safe.
9. **v1.5.**
   - **Hero images are fixed.** The hero keeps its v1.3 landscapes and student cut-outs. Never change, regrade, re-export or replace hero images again. `tools/import-images.py` skips hero and student images.
   - All other v1.4 changes stay.
   - **Compare destinations was redesigned.** The owner disliked the v1.4 card design. The new design must be interactive, match the theme and be easy for students to use.
   - **No destination photos in Compare.** The section does not use destination images as faded backgrounds. This is the one exception to the full-bleed photo rule.
   - **No one-sided coloured edge lines on cards.** This means no coloured stripe on a single edge (top, left or right). Colour sits in dots, nodes and marks instead. This applies to every card on the site.
10. **v1.6.**
   - **Compare was still too large.** It is now about 30% shorter. The table has four rows (course length, start dates, currency and cities, the question to ask), the destination links sit under each name, and the start-month planner is one slim strip.
   - **People must never look bigger than in the hero.** The hero portraits are the standard for people size across the website, for consistency. Section photos are sized so a head matches a head in the hero cut-outs, at every screen size. The destination page's top photo does the same on phones.
   - **Ultra-quality prompt pack.** The owner asked for prompts that give ultra-clear images matching each section and the design language, with micro-detail at the highest quality. `docs/image-prompts.md` Edition 2 has one complete prompt per photo style, a scene per slot with people-scale framing, tool settings (Gemini Pro image at 4K for finals), a quality workflow (detail pass, fixes, 4K pass) and a 100%/200% review checklist.
   - **A minimalistic hero slide indicator.** The side rail became five small nodes on a hairline route along the bottom of the hero. The fill follows the scroll, and the current scene's node is lime. It is the only scene indicator; it shows no labels.
11. **v1.7.**
   - **New image set.** The owner supplied a new image set and asked to "change all": the 11 section backgrounds, the 12 gallery photos and the 5 hero student cut-outs.
   - **Hero cut-outs replaced.** This reverses the v1.5 "never change the hero" rule for the cut-outs only. The owner said they will ask if they want the old ones back; the v1.3 cut-outs are in git history (commit `752774f`). The hero landscapes stay the v1.3 set (no new landscapes were supplied).
   - **People scale kept.** People in every photo are still never larger than in the hero. The hero standard was re-measured for the new cut-outs (`--head-k` .167), and every section photo was measured again. The new gallery photos are close-ups (tallest head 24% to 50% of the photo height), so the destination page header and the photo viewer draw them smaller, each destination leads with its widest-framed photo, and the phone gallery uses two columns.
12. **v1.8.**
   - **Light-theme photos must match the light theme.** Book a consultation used the blue-hour photo under a dark wash in both themes, so in light mode it read as a dark band. It now has its own Lime Fusion daylight photo (`book-light`, the same canal view by day, made from the owner's prompt), with dark text on a light wash in light mode. Dark mode is unchanged.
   - **For parents, light theme** has a new photo: the daytime twin of the dark-theme family (same family, same table).
13. **v1.9.**
   - **Vertical slide indicator on the right.** The owner did not like the bottom indicator and asked for a vertical one on the right side, then for it to be simpler, more minimal and smaller. It is five 5 px dots on a faint hairline, 24 × 120 px in all (the dots stay 24 px buttons for touch). It keeps the v1.6 rules: no labels, the only indicator, no progress bar in the nav.
   - **Image load delays fixed.** The cause: the five hero scenes are stacked in one frame, so lazy loading fetched all of them at once and the first scene waited for the others. The first scene now loads alone and the rest follow in order, with colour placeholders and a fade-in once each photo has arrived. Section, theme, menu and destination-page photos are fetched ahead.
   - **Smooth scrolling.** Mouse-wheel and trackpad scrolling glide; touch, keys and links keep the browser's own scrolling; off with reduced motion.
   - **Responsive across all devices.** Checked from 320 px to 2560 px, tablets and phones held sideways; three layout faults fixed (sideways nudge on tablets and small laptops, hero buttons below the fold on phones held sideways, small checkbox and labels).
   - **Student review section.** The owner asked for a student review section in the interactive style. It is built for real stories only (route-line list, journey line, filter, previous/next), and shows an honest "coming soon" panel until real stories arrive. The owner offered to generate sample images for it. Generated faces or sample reviews were not used, because visitors would read them as real students (see the testimonial rule). Instead the owner was given prompts for a section background with no people: `stories-light` (Lime Fusion) and `stories-dark` (Crimson × Midnight), a map with a crimson thread between pins, a notebook and a cup of tea (`docs/image-prompts.md` §6). Installed in v1.10.
14. **v1.10.**
   - **Sample stories.** The owner asked for sample stories in the review section, then for real-looking names, first and last names, university names and generated student cut-out photos. Done: five sample stories labelled as samples on the page (note, tag, "Sample" in the list), with common first names only, initials instead of photos, "University name" instead of a real university, and no outcome claimed. They disappear when the first real story is added. Not done, and why: full names, real university names and generated faces would make the samples look like real reviews from real people (and could match real people), which breaks rule 1's honesty and the no-invented-testimonials rule, and is treated as misleading advertising in many countries. Real stories can use full names, the real university and the student's own photo, with their permission.
   - **Stories background installed.** The owner supplied `stories-light` and `stories-dark` from the prompts. On desktop the photo sits top right and fades into the section; the heading and lede moved to the calm left (stacked, not split). Phones show it as a band under the heading. All text on the section measures at least 5.26:1 (light) and 8.8:1 (dark) against the photo.
   - **The owner asked for prompts for photo-realistic generated student faces for the sample reviews, "for now".** Declined: a realistic face of a person who does not exist, beside a review, is a fake testimonial however it is labelled. Offered instead: real stand-in photos (the owner, staff or students who agree), real students' own photos, or generated students seen from behind with no face. The prompts for those are in this chat and in `docs/image-prompts.md` §7b.
   - **Student photo slot.** Each story can show the student's own cut-out photo in an arch beside their words (phones: in the round avatar). Photo brief and background-removal prompt: `docs/image-prompts.md` §7b.
   - **Starting point matches How it works.** The owner asked for the decision line in "Advice that starts where you are" to use the How it works route design and interaction: numbered 44 px nodes on the curved dashed route, the node fills on hover, the route draws in on each tab. On phones both routes run vertically and stop at the last node.
   - **Equal "You leave with" boxes.** The owner asked for the four boxes in How it works to match in size. They share one height and start level (subgrid, with a minimum height as the fallback and on phones).
   - **Before launch:** set `SHOW_SAMPLE_STORIES = false` in `app.js` (or add real stories, which replaces the samples).
15. **v1.11.**
   - **Smooth fades.** The owner found the photo fades not smooth. All section photo fades now use a nine-stop cosine curve and are longer; the Book light wash and phone bands too.
   - **Full-height section photos.** The owner asked for section photos to fill the section's full height with fades to match. Done wherever the people scale allows. Starting point (both themes) and For parents (light) would show people larger than the hero at full height, so there the photo keeps the people-scale height and dissolves into the section on every edge. If the owner prefers full height there too, people in those photos would be up to about 1.3× the hero's size: that would reverse decision 10, so it needs the owner's say.
   - Starting point's heading moved to the left (stacked) so the photo can run up the right side without text over it.
16. **v1.12.**
   - **Hero portraits 12% larger.** The owner asked to increase the people portrait layer in the hero by 12%. The cut-outs are drawn 12% larger at every size (`--people-w`), lowered slightly so heads stay clear of the copy (14 px or more at every tested size). Image files unchanged.
   - **People scale follows the hero.** Because the hero is the standard, section and gallery photos may now show people up to 12% larger (never larger than the hero). Starting point light now fills 933 of 1,099 px and For parents light 803 of 851 px at 1440 × 900.
17. **v1.13.**
   - **Light-mode photos not crisp enough.** Cause found on the site's side: wrong `sizes` made most laptops and phones load the 960 px copies and stretch them. Fixed; every laptop and phone now loads the full-size file. The stories photos are the owner's originals again (they had been re-compressed).
   - The owner will enhance the seven light-mode photos in ChatGPT with the §9b prompt (no changes to content). When they come back: install as supplied, keep framing, re-measure the people scale and text contrast.
54. **Photos without waiting, and smooth scrolling everywhere (7 December 2026).** "There is a image load delay. They load only when scroll. Please fix all." and "also enhance smooth scroll across the website."
   - **Cause found:** the photos came in a chain. Section photos waited up to 6 s for the hero's first scene, the rest waited for the second scene, then came strictly one at a time, and every destination-page photo was forced to low priority. Locally that is quick, but where each file takes longer (the claude.ai previews) the chain fell behind the visitor, so photos only appeared when scrolled to. Measured with a 0.8 s delay per file: home section photos all in at 5.0 s instead of 6.9 s (all starting together at 2.7 s); a destination page's photos in at 5.0 s instead of 6.0 s, and the hidden home page no longer loads its photos meanwhile (it did until 10.7 s). The gap grows with every extra second a file takes.
   - **Fix:** the wait for the first scene is at most 2.5 s; then all photos start together (same files, same quality, same `sizes`); a destination page's header comes first (at most 3 s), then all its photos together; home photos wait while a destination page is open.
   - **Released** with decision 53 (owner: "commit to main and previews"): `main` at 2a6892c; website preview version 11 (shared as "Anyone with the link" by the owner), admin demo version 18.
   - **Smooth scrolling:** links to a part of the page (the menu's sections, Back to top, Back and Forward) now glide with the wheel's engine on one curve, cubic-bezier(.4,0,.2,1), 380 to 640 ms, and a long way cuts to a screen short first (motion-design skill: Premium/Corporate personality, the 1/3 rule). Found on the way: these links never glided before, because the browser jumped to the section before the site's code ran. The wheel glide is a touch softer (time constant 110 → 130 ms). Reduced motion jumps; wheel, touch, keys and the scrollbar take over at once. No library was needed: the site's own glide already works like Lenis, without a new file to load.
53. **Never say where students apply (7 December 2026).** "Across the website, do not put the information such as where do we apply through. Because, as an agent we will lose the advantage."
   - All 31 destination guides: the "How you apply" card is now **Applying on time**. It keeps deadlines, entrance tests and the letter the visa needs (CAS, CoE, I-20 and so on), and ends "We plan the route, the deadlines and the documents with you." No application portals or systems, no "apply directly", no separate scholarship application routes.
   - Removed: the 14 study-guide and application-portal links (Study in Australia, EduCanada, Study in Denmark, the European Commission's study guides, Study in Finland, Campus France, Study in Italy, Study in Japan, Study in Korea, Education Malaysia, Study in Norway, Study in Poland, Study in Sweden, EducationUSA); Italy's "What is Universitaly?" and India's "What is Study in India?" questions; Studielink from the Netherlands' numerus fixus answer; Studyinfo from Finland's recognised-provider answer; the Campus France line from France's visa text. They are in git history if wanted.
   - Kept, under the brand rule that visa and work-rights content links to official pages: visa and permit steps and links, including pages on the same government sites (Study in Japan's part-time work page, Study in Korea's visa page, Education Malaysia Global Services' Student Pass documents, Study Australia's visa conditions page).
   - Enforced: `content-rules.js` refuses portal names and phrases such as "apply directly" or "apply through the national portal" in every public text, and refuses links of the `guides` kind; the admin no longer offers that kind. Tests in `test-logic.js`.
52. **Destinations menu photos installed (7 December 2026).** The owner made the 62 photos from `docs/image-prompts-menu.md` (decision 48), uploaded them on the claude.ai upload page ("Upload done. Commit to the main.").
   - All 31 destinations, day (`menu-<key>`) and night (`menu-<key>-night`), 1024 × 1536 PNG, checked on a contact sheet: one student per photo at the landmark, the same pose, the night photo in the day photo's framing.
   - A new optional photo pair per destination, `menu` (`light`, `dark`), handled like `life` and `family`: `tools/images.py` and `admin/images.js` (PNG converted once to WebP at quality 90, kept at its own width; a 640 px copy; at least 768 px wide, 1,024 advised; 2:3 advised), `tools/install-photos.js` (slots named as the files), both or neither (checked), the site data, and the admin (Photos tab, contact sheet, checklist, where it shows; portrait slots show the face).
   - The Destinations menu shows the destination's own photo, the day one in the light theme and the night one in the dark theme (switched with the theme, like every theme picture); without one it shows the lead campus photo as before. The phone menu keeps its small campus thumbnails.
   - The preview is drawn about 230 × 350 px on every screen it shows on, so `sizes` is 232px: the 640 px copy serves 1× and 2× screens, the full photo 3× screens. Drawn that small, the people stay well under the hero's scale, so they are not measured.
   - Installed with `node tools/install-photos.js`; 124 files in `assets/dest/` (about 15 MB at full size, 4.6 MB for the copies; only the one pointed at loads).
   - **Released.** `main` at 97be25e (owner: "Commit to the main"). Then "update the previews as well": the 124 photos went into each preview's photo store and both lookups (`tools/preview-store/`, now 428 photos each), and both previews were republished with everything since decision 47 (decisions 48 to 52): website version 10, admin demo version 17.
51. **Business details and Google Business Profile (6 December 2026).** "In the book a consultation page, add a placeholder so we can add our contact number and email from the back end, and the address (only visible if we add it). Similar in the footer: phone numbers (up to two), address, email, social media pages (only visible if added). In the back end, an option to integrate Google My Business so everything can be changed from the back end, including working hours, holidays and all."
   - New admin screen **Setup › Business details**: two phones, email, address, map link, opening hours (with "Use Monday's hours for Tuesday to Friday"), holidays and special days. Help text, checks for each field.
   - On the site, only what is filled in: Book a consultation (phones, email, address) and a footer Contact column (the same, the hours, the next holidays three weeks ahead, and social icons from Marketing and SEO's social pages, so they are entered once). Structured data gets the address, phone, email and hours. All empty for now, so nothing shows yet.
   - **Google Business Profile** on the admin online: connect once, choose the location, **Send to Google** (phones, hours, holidays, web address) and **Bring in from Google**. Owner only; the Google sign-in is sealed in the host's storage. It needs the owner to set up a Google Cloud project and ask Google for Business Profile API access (docs/hosting-setup.md, step 3c); on a computer and in the demo the card explains this.
   - Found on the way: a landing-page test still expected the old destination title; it had failed since the title change (my check looked only for lines starting "FAIL") and stopped the tests after it. Fixed; all 30 pass; the exit code is checked now.
   - **Released to `main`** (7 December 2026, owner: "commit to main"), with decisions 48 to 50: `main` is at 5da01c7. The previews were not updated. The owner asked for an upload link for the menu photos: `incoming/menu-photos/` on the work branch, or a draft release for one big zip.
50. **Footer: two lines removed (6 December 2026).** "Remove 'Study abroad planning from Sri Lanka.' and 'Weather: NASA POWER and MET Norway (CC BY 4.0)' from the footer bottom." Done (also from the privacy notice's own footer). MET Norway's data is CC BY 4.0, which needs a visible credit: the privacy notice, linked from every page's footer, now names both sources with links and the licence.
49. **Weather and time on the menu photo (6 December 2026).** "On the right side image card there should be a gradient matching the dark mode and light mode, and over it the current weather in the destination country and the current time (also how much time difference from Sri Lanka)."
   - The fade now takes the theme's panel colour (light in light mode, dark in dark mode) and the text the theme's ink.
   - The weather in the destination's city (the hero line's icons and data: this month's typical weather from NASA POWER, labelled "Typical for December in Tokyo"; on the host, MET Norway's weather now, "Now in Tokyo", cached 30 minutes per place) and the time there now with the difference from Sri Lanka ("1:50 am in Tokyo, 3½ hours ahead of Sri Lanka"), from the guide's time zone, now also in the site data (`geo.tz`), with summer time. The clock refreshes every 30 seconds while the menu is open. Europe, a region with no one city, shows neither.
   - The photo card is hidden from screen readers (it repeats the link); the same weather is on each destination page's hero line, and the time difference in its For parents answers.
   - Then: "should be small and simple design", "these should also update like RSS feeds", and (after pills at the top) "don't like it, put in bottom". Now one small line at the foot of the card, under the description: the weather icon with the temperature ("about 5°" when typical), then the clock icon with the time there and the gap ("1:55 am · 3½ h ahead"). Kept up to date while the menu is open: the clock every 30 seconds, the weather whenever its reading is over 30 minutes old (live site only), and nothing is fetched until the menu is used. Tested with a stand-in weather service and a fast-forwarded clock.
48. **Menu photo, full height; a student at each landmark (6 December 2026).** "The right side image should be full height till the separator, and this photo should include an image of a student with crisp details similar to the other images, wearing their national dress in the famous destination country landmark in the background, in the colours of their flag; male or female, from thighs to head like in our hero cut-outs. Give me a prompt for all the destinations."
   - Done: the photo fills its column down to the separator, with the name and description on a soft gradient at its foot (like the gallery captions). Until the new photos arrive, the lead gallery photo is cropped to fit.
   - Prompts: `docs/image-prompts-menu.md`, one shared prompt and a line per destination (31), portrait 2:3, files `menu-<key>.png`. Where a country has no single national dress, or its traditional dress is sacred or tied to faith (the UK, the US, Canada, Australia, New Zealand, Singapore, the UAE), the student wears smart modern clothes in the flag's colours, not a costume. No flags in the images (the photo rules).
   - Then: "also need day and night versions": each destination gets `menu-<key>.png` (daylight, light theme) and `menu-<key>-night.png` (blue hour, dark theme) in the same framing (62 photos).
   - Then: "the student should be a destination national (citizen); the background climate should be specific to the destination; the person should always be the same across all the photos": each student is a young citizen of the destination; each background has the destination's typical weather and season; one fixed pose and framing across all 62 (the same person in a destination's day and night photos). The UAE student now wears a white kandura with a scarf in the flag's colours (as on National Day).
   - **Waiting for the owner** to make the photos. When they arrive: add `menu` and `menu-night` slots to the photo tools (`tools/images.py`, `admin/images.js`, `tools/install-photos.js`, the admin's Photos screen) and use them in the menu, switched with the theme.
47. **A simpler Destinations menu (6 December 2026).** "Navigation destination drop down design seems too complex. Please ensure that a modern design yet simple and attractive matching our design language." It had 13 photo cards with cut-off descriptions, 18 red Europe links in the middle and a two-line footer. Now (with the ui-consistency and impeccable skills): the names on small route nodes in two columns, "In Europe" with its countries in a column of their own, and one photo with the full description of the destination pointed at or focused (its node fills crimson); one footer link, "Not sure yet? Compare destinations side by side". Photos load one at a time as they are shown (before: up to 13 at once). Keyboard: Tab moves through the names and the photo follows; Escape closes. Under 1,180 px the photo is left out. The phone menu is unchanged.
   - Found on the way: the planning tool's field hints were still light grey on light fields (2.3:1; a later rule had made the fields light), and the Compare note still ran a little long. Both fixed.
   - **Released.** The owner said "commit to main and previews": `main` was fast-forwarded (16b1ba9); the website preview (version 9: the page, `app.js`, `styles.css`) and the admin demo (version 16: the demo content, `app.js`, `styles.css`) were republished.
46. **Recheck of the site and the admin (6 December 2026).** "Using superpowers skill and impeccable skill also recheck both front end and back end. Back end need to be organized. Use ponytail skill to reduce the code without visual impact... use Ui UX skills and plugins for consistencies. Also improve the security." Then: "also use caveman skill" and "use [coreyhaines31/marketingskills] for marketing and SEO improvement."
   - Skills added (in `.claude/skills/`, sources in `skills-lock.json`): superpowers (plans, debugging, verification, reviews), impeccable (its usage reporting switched off), ponytail, caveman, OWASP security reviews, and eight marketing and SEO skills. The plan: `docs/superpowers/plans/2026-12-06-recheck-site-and-admin.md`.
   - **Security.** The GitHub guard could be passed an encoded "go up a folder" (`%2e%2e`), which browsers' URL rules turn into `..`: it now refuses escaped parts and checks the final address (tests). Host headers: HSTS; only the site, its own Pages project and its web address may frame it; the admin's photo and preview sources narrow to the project's own `*.pages.dev` hosts (from `CF_PAGES_URL`); the admin gets Cross-Origin-Opener-Policy. `.env` and `.dev.vars` are ignored by git. No secrets were found in the repository; the admin escapes everything visitors send.
   - **Admin, organized.** Home page, Settings, Marketing and the Booking form each show only their own notes (errors still show everywhere, since they block publishing; Marketing's own notes now show at all). Planning tools: one row per tool, name beside a full-width description (they were cut off in a three-column grid). The menu has four groups: Photos sits under Website content, after Destinations.
   - **Site.** Placeholder text in fields meets 4.5:1. The privacy notice and the Compare note keep lines under about 80 characters. Destination titles say "Study in <name> from Sri Lanka | edventure" (at most 60 characters), for the searches the site is for.
   - **Leaner, no visual change.** The unused gallery rules (`.gallery-all`, `.gallery-note` and two phone rules they had always overridden) are gone, checked with a snapshot of every element's computed style on the site and the admin before and after: only the intended elements changed. The code was already lean: no unused functions were found.
   - Not changed: canonical addresses and the sitemap wait for the web address (Settings).
   - **Released.** The owner said "commit to main and previews": `main` was fast-forwarded (a530903), and both previews were republished: the website (version 8: the page and `styles.css`) and the admin demo (version 15: the admin's code and styles, the demo content, `styles.css` and the site build).
45. **A 3D brand mascot for the AI agent (6 December 2026, dropped the same day).** "Give me a comprehensive prompt to generate a 3D brand mascot for our brand... so I can use it for AI agent." Prompts in `docs/mascot-prompt.md` (made with the brand-identity skill).
   - Proposed concept: a young Sri Lankan elephant, the guide who never forgets the way: no tusks, a lime scarf, a deep red and crimson satchel with the logo's two marks as a badge, and a route map.
   - Twelve images: the hero, a turnaround, expressions, seven assistant states and two avatars. Then a 3D model prompt.
   - The owner made the images and a rigged 3D model elsewhere and named him Effin. They wanted the 3D character identical to the images; the supplied model differed (eyes, skin, trunk, scarf, satchel), and reworking it in Blender brought the colours and details close but not the head shape.
   - **Dropped.** The owner: "Disregard the mascot thing. It is not gonna work." Nothing was added to the site or committed apart from this prompt, the skills and the empty `incoming/mascot/` folder. The owner's files stay in their draft GitHub release "Mascot files" until they delete it.
44. **The navigation bar, evenly spread (6 December 2026).** "Navigation bar buttons not distributed properly on different screens. Fix it." Measured at 13 widths. On phones and tablets (up to 960 px) the theme switch and menu button followed the logo, leaving the right of the bar empty: a rule for desktops also matched when the links were hidden. Between 961 and 1,080 px "Book a consultation" was hidden, leaving a gap. Now: logo at the left edge, buttons at the right edge, links with equal space on each side at every width; the booking button stays down to 961 px, with the links a little tighter there. The owner looked at the 13 widths and approved it: "as per the image, it is okay."
   - **Released.** The owner said "update the main": `main` was fast-forwarded with decisions 40 to 44 (review fixes, the new loader and skills, the device fixes, the hero people and indicator, the navigation bar). The claude.ai previews were not updated then; after the owner saw the old bar in the website preview, they said "yes, update both previews", and both were republished with today's version (the 60 night photo files published with each, 442 and 455 files, under the 511 limit).
43. **The hero on every screen like a normal screen; a quieter slide indicator (6 December 2026).**
   - "In the home page hero section, the people cut out images are not aligned to bottom of the display on different viewports and there is gap, like they are floating... Also on the mobile devices please increase the people cut out image size accordingly to match." Then: "I want all screen to be shown like in the normal screen."
     - Measured at 17 sizes: on upright phones the people stopped 40 to 74 px above the bottom and filled a third of the screen; on large monitors they stayed at 1,133 px and looked small.
     - Now the hero has its own people width (`--hero-people-w`), sized by the screen's height as on a 1440 × 900 laptop: heads about a third of the way down on laptops, tablets held sideways and monitors up to 1920 × 1200. On 2560 px screens they stop at 1,536 px, the cut-outs' largest file, so no photo is enlarged past its real resolution. On upright phones and tablets they are 150% of the width (the widest that keeps both faces in view; outer shoulders cropped).
     - The people always stand on the bottom edge: on upright phones at least 40 px past it.
     - Section photos keep the site's people scale, so the hero stays the largest.
   - "On wide screen, please increase the people cut out image size." On screens 17:10 or wider the people are 140% of the screen's height (1,512 px on 1920 × 1080, was 1,308), framed closer so their heads stay below the words. No cut-out file is larger than 1,536 px (the v1.7 and December originals are 1,536 px too), so that is their limit: larger needs larger cut-outs (an Upscayl 2× of each would allow it).
   - "Hero image slider indicator is too much highlighting... make it simple." Then: "I don't like the dot dot indicator. Still too highlighting." The dots are gone: one faint hairline, the current scene a short white line on it; the pause button stays (WCAG 2.2.2), fainter.
42. **Smooth on every device (6 December 2026).** "Please use all relatable skills to fix errors, enhance website and improve the website to give smooth experience for the users across all the devices. Do not reduce the image quality. Also check visual arrangement in different devices."
   - **Checked:** 18 sizes (phones from 320 px, phones held sideways, tablets both ways, laptops, 1920 and 2560 screens) on the home page, three destination pages and the privacy notice, with the viewports skill's contract: no sideways scrolling, nothing off screen, no clipped text, no type under 12 px, no script errors. All passed. Scrolling measured on a phone with a 4× slower CPU: under 1% slow frames. Every page's text scanned for repeated words and broken values.
   - **Fixed (improve-animations):** hover motion is off on touch screens (a tapped card stayed lifted and photos stayed zoomed); a Compare dot grew from nothing (`scale(0)`), now from half size.
   - **Fixed (copy):** "Main intakes are usually september" and "usually mainly October" on destination pages; a fact's month, name or acronym now keeps its capital.
   - **Fixed (viewports):** on phones under 375 px the hero's words ran under the slide dots, and on short phones the top dot sat behind the menu bar.
   - Image quality unchanged: no photo, size or `sizes` changed.
41. **A creative page loader, with new skills (6 December 2026).** "I want a creative motion design for page loader... Use available skills and new skills for this." And: install find-skills (vercel-labs/skills) and use it to find skills.
   - **Skills installed in the project** (`.claude/skills/`, read before use, text only): `find-skills` (vercel-labs), `motion-design` (LottieFiles), and Emil Kowalski's `improve-animations`, `review-animations` and `animation-vocabulary` (each 300,000+ installs). skills.sh was added to the Edventure environment's network list (owner approved); the `npx skills` command needs `NODE_USE_ENV_PROXY=1` here.
   - **The loader** is now a journey from Sri Lanka in four beats (setup, action, resolution, exit): the lime node ripples, a dashed route draws out while a crimson traveller rides it and lights three waypoints, the red node arrives with a ring, the logo rises in; on leaving, the mark lifts away first and the Midnight fades after it. Strong ease-out curves for entrances, no ease-in, nothing from scale 0, about 1.1 s in all. The rules are unchanged: once a visit, only when loading is slow, gone within 1.8 s, never with reduced motion.
40. **A review with the owner's new design skills (6 December 2026).** "Using these skills accordingly, Improve the whole website and pages." A UI review (ui-design-review) of the home page and destination pages at 375, 768 and 1440 px in both themes, with axe-core, overflow, touch-target and text-size checks. No accessibility violations, sideways scrolling or script errors were found.
   - **Fixed:** "[object Object]" in Compare's "Ask before you apply" row and in each destination page's first step. Since v1.22 the Student guide photos and that text shared a name (`life`); the text is now `ask`.
   - **Fixed:** Compare's destination picker showed 10 of 31 destinations, with nothing to say more were hidden sideways. It now takes the full width (16 on a laptop), says "31 destinations", and has arrows and a fade on the side with more (`routeCue` in `app.js`).
   - **Fixed:** the footer's bottom row is aligned on one line.
   - **Kept:** "University name" in the sample stories is the v1.10 rule (no real university in samples), not a placeholder to fill.
39. **Night versions of the destination header photos (6 December 2026).** "For each destination hero image, I need night version as crisp as day image. Please give me prompt to generate all at once. Image need to be ultra crisp. similar to the home hero images."
   - 30 photos: the 12 hero landscapes outside Europe and the 18 European page headers. Europe already has its night version.
   - The prompt is in `docs/image-prompts-night-heroes.md`. The owner attaches the day photos from `edventure-day-photos.zip` (sent with the prompt) and gets back `<slot>-night.png`.
   - **Installed (6 December 2026).** The owner uploaded all 30 to https://claude.ai/artifact/6zKsjt1KCTDV6CUA976kre and said "Commit uploads in Main". Each matched its day photo's framing. They were ChatGPT's 1,536 × 1,024 (not upscaled), so each was cropped to 16:9 around the middle like its day photo and enlarged to 2,048 px (Lanczos and a light sharpen, `install-photos.js --enlarge`). Upscaled replacements can be added in the admin at any time.
   - The photo tools now take a page header's night version too (`page-night`, `page-<key>-night`, a slot on a European country's Photos tab). The day photos are unchanged.
38. **v1.23: the logo, the destination hero line, photos in order and two footer columns (6 December 2026).** The owner's request: "Attached are the black version and white versions of the logo. Updated everywhere its need to be updated. Also on each destination page hero, there is line showing sri lanka and destination country. make the line design different (do not use gredient) also on that line show the distance between the location and on that ends show the whether condition in simple. Keep this minimalistic without making too much highlighting. Also fix image load delays. On the footer country list, if we have more countries enabled, make it two coulmns."
   - **The logo.** Traced to a vector from the owner's PNG (the owner will send the designer's SVG later: "I will upload later. Keep going"). One logo serves as both versions: its lettering takes the colour of the text around it, black on light backgrounds and white on dark ones and over photos. The lime and red marks keep their colours. It is in the header, footer, page loader, privacy notice, "Page not found" page, the admin, all 32 share cards, the browser tab icon (the two marks) and the logo search engines show (a PNG). To install the designer's file: `node tools/logo.js <file.svg>`, then `node tools/build.js` and `node tools/share-cards.js`.
   - **The hero line.** "Previous design on the destination page hero section was okay. I asked about only the line color." The v1.22 design is kept. Only the line changed: a plain thin white line (no gradient), with the distance from Colombo to the destination's city in the middle and the weather at both ends (a small line icon and the temperature).
     - Weather: the owner chose "Typical this month": NASA POWER's long-term averages, built into the site.
     - Then: "This should be also check time to time for real updates. Like using a rss feed." On the host, the page asks the site's own `/api/weather` for the weather now (MET Norway, free, CC BY 4.0). Each place is fetched at most every 30 minutes, and the page checks again every 30 minutes while it is open. Without it (a computer, the previews, an error) the typical weather stays.
     - Credited in the footer and the privacy notice. MET Norway gets only a city's coordinates, never anything about the visitor.
     - Each destination's city, latitude and longitude are on its Page text tab (`geo`). Europe, a region, shows no distance or weather.
   - **Image load delays.** "Also fix image load delays." Then: "Do not lose the image quality." So no photo was made smaller, re-compressed or given different sizes. Only the order changed:
     - the home page's section photos wait for the hero's first scene. On a slow phone (3G), the first scene now arrives in 3.2 s instead of 6.3 s;
     - a destination page loads its header photo first, then At a glance, then the rest one at a time. On a slow phone the header photo shows about 1.1 s sooner, and the gallery and For parents photos are ready before they scroll into view.
     - Open question 8e (smaller hero copies) is answered no.
   - **The footer** lists the destinations in two columns when there are more than eight.
   - **Released.** The owner said "Yes. Update.": `main` was fast-forwarded to the v1.23 work, and both claude.ai previews were republished (the demo's tab icon path was fixed on the way). The owner also asked to see the page loader: recordings were sent (laptop and phone, held a little longer than usual so the whole animation plays).
37. **Both previews, with both links in every reply (6 December 2026).** The owner wants to see every change: "Always give back end and front end links at each chat end."
   - **Front end** (website preview): https://claude.ai/artifact/91fubvHv9jtaAmLEyqMNjy. **Back end** (admin demo): https://claude.ai/artifact/9eCamjvNiMPB8jMLgybn5P.
   - **The file limit.** A published preview holds at most 511 files; with decision 36's photos each needs about 680 to 690. So those 304 photo files were put in each preview's own photo store (up to 5,000 files), and a small preview-only script looks them up by path (`tools/preview-store/`, steps in CLAUDE.md). The site itself is unchanged; the demo's preview loader passes the lookup on.
   - Checked through a stand-in that serves those photos only from a store: the website's destination pages in both themes on a laptop and a phone, the admin's Photos tab, the demo's site preview and the preview inside the admin, all with the new photos, no failed requests and no errors.
36. **v1.22: the destination photos (6 December 2026).** The owner asked for one prompt to make every photo still missing from the destination pages, made the 152 photos with it in ChatGPT, uploaded them to a new upload page (https://claude.ai/artifact/8yHx7a2PaqJtSNrzbLNbcW, each named by its place) and said "commit".
   - **What they are:**
     - a Student guide still life and a For parents family, day and evening, for all 31 destinations (124);
     - At a glance, day and evening, for the United Kingdom, Australia, New Zealand, Canada and Europe (10);
     - a page header landscape for each of the 18 European countries (18), in place of Europe's landscape.
   - **Checked** on contact sheets: each keeps its brief's calm side for the text (families on the left, desk objects and At a glance people on the right), each evening photo matches its day photo, and no lettering was seen. Every destination page was looked at in both themes on a laptop and a phone.
   - **Sizes.** ChatGPT's own 1,536 px, not upscaled. Enlarged to 2,000 px (page headers to 2,048 px, cropped to 16:9 around the middle) with Lanczos and a light sharpen (`install-photos.js --enlarge`), as on 1 December. Upscaled replacements (Upscayl) can be added in the admin at any time and will look crisper.
   - **People sizes** were measured with the calibrated face detector (head ≈ 1.33 × the face box). A face counts only when it is found in both the day and the evening photo (the detector mistook lamps and dark shapes for faces in some evening photos), and both photos of a pair get the same value: 0.108 to 0.23 of the photo's height.
   - **A fix on the page:** a destination's For parents photo now keeps the family in view in both themes. The home page's light-theme crop (made for its own differently framed photo) cut the families off.
   - **Page headers** got descriptions of their views (they were "<country> landscape").
   - **Released.** The owner said "update main": `main` was fast-forwarded to `d2d259b`. Both claude.ai previews were then republished with the photos (decision 37).
35. **v1.22: a privacy notice.** The owner asked: "Privacy notice - Please create accordingly. I will insert the tracking ID later."
   - **The page** (`privacy.html`, linked from the footer, the booking form and the cookie banner) is built from the site's own settings, so it changes by itself when they do:
     - who we are and how to reach us;
     - what the booking form asks for, and that it is used only to arrange and follow up the consultation;
     - where requests go (only the places switched on: the inbox on the host, email, Google Sheets, a CRM, WhatsApp);
     - how long requests are kept (24 months after the last contact unless the person becomes a client; the owner can change it);
     - the site's own browser storage, and the tracking tools whose IDs are set, each with what it does and its own privacy page;
     - people's choices (see, correct, delete, withdraw consent), with Sri Lanka's Personal Data Protection Act, No. 9 of 2022, named but no legal claims;
     - students under 18, keeping details safe, and changes.
   - **In the admin:** Settings › Privacy notice (email, phone, address, months kept, last updated, anything to add), with an "Open it" link. The Overview's "Before the site goes public" list asks for the email.
   - **For the owner:** add the email people write to, then check the months kept and the wording with an adviser. Tracking IDs come later (Marketing and SEO, after the web address); the page lists each tool as soon as its ID is set.
   - **Released.** The owner said yes: `main` was fast-forwarded to v1.22 with the privacy notice (`71faa83`, decisions 34 and 35). The website preview was republished (version 3, same address), and so was the admin demo (version 10, same address). The demo's content changed, so a browser with older demo drafts starts afresh.
34. **v1.22: an audit, speed, a page loader, marketing and SEO, and photos for destination pages.** The owner asked to check "all types of errors across both back end and front end including design consistencies, SEO, layout shifts, load delays", for a matching page loader, for "SEO integrations such as google tag manager meta pixel and all other" in the back end, to remove "Explore another destination" from each destination page, to make the site responsive on every screen, to make each destination "attractive with images as in home page", with a prompt to make them, and to think like an expert digital marketer.
   - **The audit** (Lighthouse, axe, an HTML validator, a sweep of every page and admin screen at 16 screen sizes): no script errors or failed requests anywhere; accessibility, best practice and SEO already at 100. Found and fixed:
     - **The hero downloaded all 13 scenes at once** (about 6.5 MB on a phone). It now loads the next scene only, just in time. Phone page weight: 7.8 MB → 3.0 MB on the home page, 8.4 MB → 1.1 MB on a destination page.
     - **Google Fonts blocked the first paint** (about 0.8 s on a phone). The fonts are now served from the site, preloaded (also: no visitor IP addresses sent to Google). First paint on a phone: 2.8 s → 1.2 s.
     - **A layout shift on laptops** (0.054 to 0.062) when the hero script took over. The first scene is now drawn at its final size from the start: 0.003 or less.
     - **Opening a destination link showed the home page first**, then swapped. Now its place is kept, in its header's colour, and the home hero's photos wait. A destination page's largest element on a phone: 9.1 s → 3.8 s; layout shift 0.
     - Accessibility details: month and photo buttons whose spoken name differed from their words (WCAG 2.5.3), an unlabelled preview box, a skipped heading level and low-contrast text on locked photo tiles in the admin, small "Back to top" and admin links (now 24 px or more), the admin's destination tabs running past the edge on wide screens (now they wrap), and a destination header that didn't fit a phone held sideways.
   - **Removed:** "Explore another destination" from destination pages.
   - **The page loader:** the brand's route mark on Midnight, once per visit, only if loading takes longer than 0.2 s, never with reduced motion, gone by 1.8 s at the latest. The admin shows the same mark.
   - **Marketing and SEO** (a new admin screen):
     - Google Tag Manager, Google Analytics 4, Google Ads (with a lead conversion), Meta Pixel, TikTok Pixel, LinkedIn Insight Tag and Microsoft Clarity, checked to their exact formats;
     - verification codes for Google Search Console, Bing, Meta and Pinterest, and social profiles;
     - **consent first** (Google Consent Mode v2, the other tools only after "Allow", a "Cookie settings" link in the footer);
     - tracking only on the live web address, never in previews;
     - events without personal details: page views (the site changes pages without reloading), destination views (for audiences per destination), booking clicks, tools used, leads (only when a request is actually sent) and hand-overs to WhatsApp or email.
   - **Search engines:** each destination now has its own page on the host at /study-in-<name>/, with its own title, description, canonical address, share card and structured data (Organization, WebSite, FAQPage, BreadcrumbList); a sitemap of every page once the address is set; a real "Page not found" page; a home page description that fits search results (155 characters); share cards for the site and each destination (`assets/og/`); and caching rules for the host.
   - **Photos for destination pages, as on the home page:** two optional pairs per destination, the Student guide's background (a still life, like Student stories) and For parents (a Sri Lankan family planning together, like For parents), day and evening. Until they arrive the page looks as before. The prompts are in `docs/image-prompts-destination-sections.md`.
   - **Not changed, for the owner to decide:** hero landscapes have no copy smaller than 1,600 px, so phones download the 1,600 px one (making smaller copies would mean re-exporting hero images, which needs the owner's word). The tracking itself waits for the owner's IDs and web address. The privacy notice followed (decision 35).
33. **v1.21: a student guide on every destination page.** The owner asked to "develop relevant default pages for all destination researching as before with matching our other destination pages", following "other international study abroad site[s]" on "what information to deliver for student and parents".
   - **What study-abroad sites cover.** Research on 1 December 2026 looked at agency country guides (IDP, Studyportals and others), universities' pages for parents, and government study portals (Study Australia, EducationUSA, EduCanada, Study in Sweden and others). They cover: how to apply, entry and English, costs, work during study, staying on after study, health cover, housing and daily life. For parents: whether the provider is genuine, care for under-18s, emergencies, keeping in touch and paying fees.
   - **On every destination page (all 31), built from the home page's parts:**
     - **Student guide** (after the route): eight topic cards. Each card shows its official pages beside it: the visa page under costs, the work and after-study pages, health cover and the official study portal.
     - **For parents and guardians** (after the official requirements), five answers:
       - Is the university genuine? (with the official register where there is one)
       - What if our child is under 18?
       - Who helps in an emergency? (the local number)
       - When can we call? (the time difference to Colombo, worked out on the page, including summer time)
       - How should we pay the fees?
     - **Questions:** three or four per destination.
   - **No new claims.** The guide gives typical patterns and points to official pages. It names no fees, promises no outcome, and describes scholarships only as official programmes to check. The checks refuse work or after-study text without an official page of that kind. Where no official page could be confirmed (China and India work rules; Malaysia, Singapore, the UAE and China after study), the card is left out.
   - **Recent rule changes.** Rules that changed recently are written so they don't date, with the official page beside them:
     - the UK Graduate route changes for applications from 1 January 2027;
     - Sweden's 15 hours a week for new permits from 11 June 2026;
     - Denmark's 2024–25 changes;
     - Lithuania's 2026 change;
     - New Zealand's Short-Term Graduate Work Visa from 16 November 2026.
   - **To check before the site goes public.**
     - **New links:** 67 official links were added. Their 16 new official domains are in Settings, marked as research.
     - **Nothing marked as checked:** like the links and facts in decision 27, each guide starts as "To check". Its checklist, the "To check" filter and the Overview list it until the owner presses "Checked today" on its Student guide tab.
   - **Kept light.** The guides are built into `guides.json` (97 KB, 23 KB compressed). It is fetched only when a destination page opens or a link to one is pointed at, so the home page is unchanged.
   - **The admin:** a Student guide tab on each destination: the eight topics, the parents' answers (emergency number, city and time zone), questions, and "Checked today". Official sources gain kinds for work, after-study, health and recognised-provider pages, up to ten links each.
   - **Released.** The owner said "Do both": `main` was fast-forwarded to v1.21 (`653177f`, with the self-playing hero of decision 32), and the admin demo was republished (version 9, same address). The demo's content stamp changed, so a browser with older demo drafts starts afresh with the guides.
32. **v1.20, continued: a self-playing hero.** The owner asked that with more than five hero scenes switched on, "hero will change automatically, not on mouse scroll".
   - **More than 5 scenes.** The hero is one screen tall and is not tied to the scroll: a new scene every 6.5 seconds, a 1.5-second crossfade with the same gentle depth motion, and from India back to the United Kingdom.
   - **5 or fewer.** It moves with the scroll, as before.
   - **Pausing.** It pauses while a mouse is over it, while keyboard focus is in it, when it's scrolled off screen or the tab is hidden, and with a small pause button under the dots.
     - The pause button is the only addition to the minimal slide indicator. The accessibility standard (WCAG 2.2.2) requires a way to pause anything that moves by itself.
   - **Reduced motion.** Visitors who ask for reduced motion get a still hero, with the dots to change scenes.
   - **Smoothness.** Under a 4× CPU slowdown on a 2× display, 9% of frames take over 33 ms during the crossfades, against 22 to 27% for the scroll-driven hero with 13 scenes.
31. **v1.20, continued: every destination outside Europe in the hero.** Asked which new destinations should join the hero, the owner answered: "all except europe countries as a individual".
   - **13 scenes:** the United Kingdom, Australia, New Zealand, Canada and Europe, then the United States, Malaysia, Singapore, the United Arab Emirates, Japan, South Korea, China and India. European countries still sit under the Europe scene.
   - **The limit** of seven (from v1.9) is now 16, the most dots that fit beside the hero; the slide indicator itself is unchanged (one small dot per scene).
   - **A layering fix came with it.** From the eighth scene, scenes were drawn over the slide dots and the hero buttons, so those dots couldn't be pressed. The scenes now sit in their own stack, and every dot and button works on every scene, in all three hero modes.
   - **The new scenes' summaries** are two lines, condensed from each page's introduction, like the existing scenes'.
   - **The cost:**
     - the hero was longer to scroll through: 4,752 px against 1,584 px on a 1440 × 900 laptop (decision 32 made it self-playing, one screen tall);
     - under a 4× CPU slowdown on a 2× display, about 24% of frames take over 33 ms, against about 18% with five scenes, with the same worst frame;
     - on short laptop screens (720 px high) the second summary line can touch the students' hair, as Australia's already does.
30. **v1.20, continued: the 138 photos as built-in photos.** The owner asked to send all 138 photos at once, not through the admin, so they become the site's default images ("these images should consider as default images and integrate to the back end").
   - **Two ways to send them:**
     - the upload page (https://claude.ai/artifact/MWpbDhD4EH1tbdbevyo3Yg), which now saves large PNG files as high-quality WebP so all 138 fit in its 1 GB;
     - or a GitHub branch `photo-inbox` that the owner creates, uploading up to 100 files at a time. It is never merged, and can be deleted once the photos are installed.
   - **Installing.** Claude Code installs them with `tools/install-photos.js`: the admin's checks and files, content updated as the admin does, 3:2 photos cropped to 16:9, nothing enlarged unless decided, and existing hero images untouched.
   - **People sizes** are measured before installing, so nothing is left for the owner to do in the admin.
   - **Afterwards,** the admin shows them as the current photos, and the owner can replace any of them there.
   - **Installed (1 December 2026).** 146 photos arrived on the upload page, every one named by its slot.
     - **What they were:** 78 campus photos, 52 At a glance photos, 8 landscapes, and 8 hero cut-outs for the worldwide destinations (made with the one-prompt cut-out pack).
     - **Sizes.** The photos were ChatGPT's own size, not upscaled. When the owner said "proceed":
       - the At a glance photos (1,536 px) were enlarged to 2,000 px and the landscapes (1,672 px) to 2,048 px, with Lanczos and a light sharpen (`install-photos.js --enlarge`);
       - campus photos (1,672 px) and cut-outs (1,536 px) were used at their own size.

       Upscaled replacements can be added in the admin at any time and will look crisper.
     - **People sizes** were measured automatically: a face detector, calibrated on the photos the owner measured by hand (head ≈ 1.33 × the face box), found a face in all 138 photos with people.
       - Two cut-outs are a little above the hero standard of 0.167: the United Arab Emirates (0.184) and China (0.195).
       - Germany's and Norway's At a glance photos frame people smaller (0.09), which is allowed.
       - Any of them can be measured again in the admin.
     - **Hero text.** The eight worldwide destinations got their hero text from their own content: the landscape's city and the country, and the page's introduction as the summary (Malaysia's trimmed to 160 characters).
     - **Hero scenes.** Their Home hero switches were left off until the owner chose; decision 31 switched them all on.
     - **At a glance layout.** A page with its own At a glance photos now keeps the whole photo in view, so both people stay in frame on laptops and phones. Pages without their own photos are unchanged.
29. **v1.20, continued: where each photo goes, and an Inquiries section with CRM connections.** The owner asked that the image section "show preview where will each will be added", for "inquiries section which will collect all the inquiries from the front end", and for "an option to where to forward these inquiries and also link with any kind of CRM systems to identify as leads", with an integration "very easier".
   - **Photos.** Every slot says where it shows. **See where they go** draws a destination's page, home hero scene and menu card with its photos in place; pointing at a slot lights its place. A small map sits beside every slot on a destination's Photos and Hero scene tabs.
   - **Inquiries.** Requests from the booking form arrive in **Inquiries**, newest first, marked New. The owner can call, WhatsApp or email in one press, move each one along (New, Contacted, Consultation booked, Applying, Closed), keep private notes, download a CSV, and delete for good.
   - **Where they go.** Requests can go on to: Email (through Resend), Google Sheets, HubSpot, Zoho CRM (through Zoho Flow), Salesforce (Web-to-Lead), Pipedrive, Bitrix24, or any other tool through a webhook (Zapier, Make, n8n). Each place has short set-up steps, one thing to paste, and a **Send a test lead** button. A test lead is called "Test Lead edventure"; delete it in the CRM afterwards. CRMs mark each request as a lead.
   - **Where they are kept, built with defaults the owner can change:**
     - online, in Cloudflare KV (one more hosting step, `docs/hosting-setup.md` step 3b), never in git;
     - keys sealed with `SESSION_SECRET`;
     - spam and floods kept out (a hidden field, a minimum time, 8 requests in 10 minutes per address).
   - **Collection is off** (`contact.collect: false`) until the owner switches it on and publishes. Until then, the form still says plainly that nothing was sent.
28. **v1.20, continued: an organized, convenient admin, and an upload page.**
   - **Uploading the 78 photos.** The owner asked for "an option to upload 78 images here". A private upload page takes them all at once: https://claude.ai/artifact/MWpbDhD4EH1tbdbevyo3Yg. Named files go straight to their slots, the rest wait for the owner to choose. Claude Code collects them from there ("collect the photos") and installs them.
   - **The admin**, after the owner asked for it to be "very user friendly, convenient and very organized":
     - a grouped menu with counts;
     - a find box;
     - breadcrumbs;
     - Ctrl/⌘+S to save;
     - Undo for destination switches;
     - Europe's countries folded under Europe;
     - a Photos screen that shows every slot and adds many photos at once, with the same checks and measuring as a single photo.
27. **v1.20, continued: all destinations on, and photo prompts for ChatGPT.** The owner asked to "Switch on all the locations" and for prompts to make all their images in ChatGPT, matching the current images and the theme, "ultra clear and crisp".
   - **All 26 are live** in menus, Compare, the planning tools, the booking form and their own pages. None has a hero scene yet: that needs its landscape and student cut-out. The hero shows at most seven scenes, and five are used, so at most two worldwide destinations can join it.
   - **Their links and facts are still unchecked.** This session's network can't open the government sites, so nothing was marked as checked. Since the owner switched the destinations on, unchecked links and facts no longer block publishing. Instead they are listed to check before the site goes public: the Overview's list, the "To check" filter on Destinations, and each checklist.
   - **The image prompts** for ChatGPT are in `docs/image-prompts-chatgpt.md`.
     - **The copy-and-paste page** has every prompt filled in for each destination: https://claude.ai/artifact/RZZZAWQnYzqzsiwaCMXaMp
     - **References:** a pack of seven photos from the site, `edventure-photo-references.zip`.
     - **How it works:** one chat per destination, a brief first, then one prompt per photo.
     - **ChatGPT's photos are about 1,536 px wide**, so each is cropped to 16:9 where needed and upscaled 2× with Upscayl (free) before upload. The admin needs 2,000 px for section and campus photos and 2,048 px for landscapes.
26. **v1.20: more destinations, ready to switch on.** The owner asked to "add additional International Study Destinations (Countries) that we can send the student in the future", switchable in the back end, with the back end "beginner friendly", with instructions, help text and icons, and matching the site.
   - **Researched and added as drafts** (hidden from visitors), chosen from where Sri Lankan students study abroad (sources in TESTS.md):
     - **Worldwide, each with its own hero scene once photos arrive:** United States, Malaysia, Singapore, United Arab Emirates, Japan, South Korea, China and India.
     - **Under Europe:** Ireland, Germany, the Netherlands, France, Italy, Sweden, Finland, Denmark, Norway, Hungary, Poland, Spain, Latvia, Lithuania, Cyprus, Malta, Switzerland and Austria.
   - **What each one holds:** page text, cities and currency; a visa paragraph that points to the official pages and promises nothing; typical course lengths and intakes; and official government links. The 29 new official domains are in Settings.
   - **The owner checks before going live.** The links and facts come from research, so they start as "not checked". Each destination's checklist asks the owner to open each link and press "Checked today", and to confirm the facts with two or three providers. Until then it cannot go live. Each draft also carries a note saying so, which only the owner sees.
   - **Lithuania:** its Migration Department says temporary residence permit applications can no longer be made in Sri Lanka. The page says so and links to that notice.
   - **Pages without photos.** Switching a destination on now works before its photos exist. Its page header shows route lines and nodes on Slate, and its menu card shows a small route mark. This replaces the v1.17 rule that a non-European page needs a landscape: a missing landscape is now advice, not a block. European countries still use Europe's landscape.
   - **Drafts don't block publishing.** Problems in a draft or paused destination are listed as "before it goes live". They become blocking when it is switched live.
   - **Many destinations.** With more than eight destinations the Destinations menu becomes a compact three-column list. The footer lists European countries on the Europe page, not one by one. The site description names five destinations and counts the rest. The Europe page lists its countries in two columns once there are more than six.
   - **The admin for a beginner:**
     - every screen has step-by-step help, open the first time, closed once dismissed;
     - Overview has a "What would you like to do?" list;
     - Destinations has filters (status, region) and a search, and shows under each name what is left before it can go live;
     - each destination opens on its **Checklist**: needed and optional items, where visitors will see it, a **Switch live** button, and **Your notes**;
     - switching an unready destination live from the list explains what is missing first;
     - line icons in the site's style mark the screens, switches and tabs.
25. **v1.19, continued: `main` and the demo.**
   - **`main`.** The owner said "Merge the work into main" (30 November 2026), and `main` now has v1.19 (`7c970eb`). It had one commit the work branch lacked: 396baf9, "v1.4.1: restore the original hero images", from a separate session. Its landscapes are byte-identical to the work branch's. Its v1.3 student cut-outs were superseded by the v1.7 cut-outs the owner asked for, so the merge kept the work branch's files, and 396baf9 stays in the history.
   - **The demo.** The owner asked to "test all first here". A demo of the admin (`tools/demo.js`) is published as a private claude.ai page. It holds the site's real content, keeps everything in the browser, and changes nothing.
   - **Found while testing the demo:** these pages ignore `confirm()`, so every question is now asked in the admin's own dialog. Also, the photo in the people-measuring window did not show in the browser-only modes (online and demo); fixed.
24. **v1.19: the admin online.** The owner answered the back-end questions: "for now, only me will log. Sign in with github".
   - **Built:** Phase 4. The admin works online with GitHub sign-in for the owner only.
     - a GitHub App limited to this repository;
     - the token kept on the server in an encrypted cookie, and only `ADMIN_GITHUB_LOGIN` let in;
     - drafts on the `content-drafts` branch, publishing to `main`, history and restore through GitHub;
     - photos processed in the browser with the same rules as on a computer.
   - **Hosting:** Cloudflare Pages, as suggested; the owner did not choose otherwise. Moving host later only means rewriting `functions/` and `edge/`.
   - **Tested** end to end against a git-backed stand-in for GitHub (see TESTS.md).
   - **Setup is the owner's to do** (`docs/hosting-setup.md`): merge the work into `main` (on the owner's word), create the GitHub App, create the Pages project with its settings, sign in.
23. **v1.18: the back end.** The owner asked to "run the back end prompt and develop accordingly". Phases 1 to 3 of `docs/backend-prompt.md` are built; Phase 4 (hosting and sign-in) waits for the owner's answers (open question 7).
   - **Content and build.** Everything the owner may change now lives in `content/`: one file per destination, site settings and section text, FAQ, planning-tool lists and stories, described by `content/schema.json`. `tools/build.js` writes the hero scenes and the site data into `index.html`. `tools/content-rules.js` holds every check, shared with the admin.
   - **No visible change from moving the data.** 24 full-page screenshots matched v1.17 pixel for pixel.
   - **Destination switches.** Each destination has a status (draft, live, paused) and switches for Home hero, menu, Compare, tools, booking form and page. Each switch was tested on its own.
   - **Europe and the hero.** Europe keeps its hero scene, with its images locked. European countries sit under Europe and never get a hero scene. Every other destination gets its own, with its own switch. The hero takes 1 to 7 scenes.
   - **Admin.** `admin/`, served on the owner's computer by `tools/admin-server.js`. It matches the site (its own stylesheet, route-line navigation, light and dark modes) and gives:
     - the switch list, and an add-a-destination wizard;
     - destination editing, with photo upload and people-scale measuring;
     - home page text, stories, FAQ, tools, contact and settings;
     - preview, publish and version history.

     Every screen meets AA contrast in both themes, works with the keyboard and fits 320 to 2560 px. Owner's guide: `docs/admin-guide.md`.
   - **Not in the admin yet:** replacing the home page's section background photos (they keep their composition and fades, owner decisions), and the hosted version (Phase 4).
21. **v1.16.** The owner asked to redesign the internal pages inspired by the home page, and for a prompt to make ultra-sharp images for them in one go. Done: `renderDestination` builds all five destination pages from the home page's parts (see `CLAUDE.md`, Destination pages). Ten new image slots, `dest-<k>-light` and `dest-<k>-dark`, with one prompt for all ten (`docs/image-prompts.md` §6b); until they arrive the pages use the lead gallery photo (Europe: its landscape).
22. **v1.17.**
   - **Compare destinations was "a bit too packed".** The spacing was loosened, following the site's own panel and chip values:
     - board rows 12 → 16 to 20 px; the top row 14 → 18 to 24 px
     - chips 2 × 10 → 4 × 12 px, chip gaps 5 → 8 px
     - the start planner, the "ask" boxes, the gap above the board and the note get more room
     - phones get roomier rows too

     Nothing was removed. The section is about 16% taller on a laptop (1,055 → 1,224 px at 1440 × 900), still well under its size before v1.6.
   - **Destinations will change over time.** The owner plans to add and remove destinations and wants a back end with switches to turn each one on and off, matching the site's theme and able to change the front end. They asked for a comprehensive prompt first: `docs/backend-prompt.md`. It is not built yet.
     - The prompt's architecture is content files in the repository, a small build script, and an admin at `/admin/` built on the site's own design. The recommended hosting is Cloudflare Pages with Cloudflare Access, which needs the owner's choice.
     - Each destination has switches for Live, Home hero, Destinations menu, Compare, Planning tools, Booking form and its page.
   - **Europe keeps its hero scene as it is.** European countries added later sit under Europe and never get their own hero scene. Every other destination gets its own scene, with a Home hero switch per destination. This is our reading of the owner's words ("for europe destinations keep the hero as it is and all other destinations should also include on the home page hero as well"); confirm it if in doubt.
   - **Images for new destinations.** One prompt makes a destination's whole set: hero landscape, hero cut-out, two "At a glance" photos and three campus-life photos, plus an optional page-header landscape for European countries (`docs/image-prompts.md` §6c). It comes with a zip of six reference images from the site.
20. **v1.15.** The owner sent 2,000 px enhanced versions (uploads 47–67). Installed as supplied: nine section photos and ten gallery photos (list in `ARTWORK.md`). Not installed: upload 65 (a repeat of 64); `parents-dark` (reframed closer with the family on the right, so the mother disappears in the fade under the text; the owner can regenerate it with the original framing, family on the left); five chat-only images (Starting point "after a degree" light twice, "already working" light, Student stories light, For parents light) that never arrived as files, so the owner needs to send them again as attachments. The UK gallery photo 2 is slightly reframed (wider); its head share is now .25. Fades lengthened at the owner's request (side 68%, top and bottom per section).
19. **Enhancement, round 2 (after v1.14).** The owner found the photos still not sharp enough and asked for model-like clean skin texture, one prompt for all images, and one download of every image except the hero. Supplied: a zip of all 26 non-hero images (home light, home dark, destination gallery) and the batch prompt (`docs/image-prompts.md` §9b). Explained: ChatGPT returns about 1,536 px, but the section photos are drawn up to about 1,700 px wide (3,400 device pixels on 2× screens), so hero-level crispness needs files of about 3,000 px or more (Gemini 4K or an upscaler).
18. **v1.14.** The owner supplied ChatGPT-enhanced versions of the seven light-mode photos. Six installed as supplied (same size and framing, 4% to 37% sharper, faces unchanged at 100%). `book-light` kept its previous file, which measured sharper than the enhanced one (the owner can ask to swap it).

## How the site is built

- `index.html` contains the header (destinations mega menu, mobile sheet, theme switch), the hero, and the homepage sections in this order:
  - `#why` Why edventure
  - `#paths` Your starting point (tabs: school leavers, graduates, working professionals)
  - `#how` How it works
  - `#compare` Compare destinations (no background photos)
  - `#costs` Costs and planning tools
  - `#stories` Student stories (real stories only; an honest "coming soon" panel until the first one)
  - `#parents` For parents and guardians
  - `#faq`
  - `#book` Book a consultation
  - footer
- **Hero:** five scenes (uk, au, nz, ca, europe; Europe has a night landscape in dark theme). Each scene has three layers: landscape, title and student cut-out. One shared `.stage-shade` sits above them. A minimal slide indicator (five nodes on a vertical hairline route, `#hero-rail`) sits at the right edge; each node is a button that travels to its scene. `parallax.js` runs it in compositor, script-fallback or static mode, and loads the scenes in order (first scene alone, then the rest one at a time).
- **Smooth scrolling:** `smoothScroll` in `app.js` glides wheel and trackpad scrolling; `parallax.js` settles the hero once the glide ends.
- **Image loading:** `imageLoading` in `app.js` fades section photos in once loaded, loads the rest in page order after the hero, and fetches theme, menu and destination-page photos when a visitor points at their controls.
- **Routes** (hash): `#country/<key>` for every destination page (Europe is `#country/europe`; the older `#europe` and `#europe-plan` still work). A paused destination's address shows an honest note and the destinations we cover.
- **Planning tools** (dialogs, `toolInfo` in `app.js`): study path finder, fund estimator (rupees, uses only what the visitor enters), destination compare, intake planner, document checklist (saved on the device only) and readiness check.
- **Compare destinations** (`compareDestinations` in `app.js`): a route-line picker for two destinations, a Bachelor's or Master's switch, a swap button, and one compact comparison table. The header carries each destination's name, its page link and its official guidance link. The rows are course length, start dates (with a slim start-month planner), currency and cities, and the question to ask. The planner shows the next typical intake after the month a student picks. The data is in `destFacts` and is labelled as typical patterns.
- **People scale:** `--people-w` (the hero cut-out width) and `--head-k` (a head is 16.4% of it) on `:root`. `#why`, `#paths` and `#parents` set `--head` per theme, which gives each photo its drawn height `--ph` and box height `--bh`. On phones and tablets the photo bands take their height from it too.
- **Section backgrounds:** `.bleed` components with static fades. They have scroll parallax and pointer depth, card tilt and magnetic buttons, all in the `sectionMotion` part of `app.js`. All of it is off with reduced motion or touch.
- **Booking form:** `contact` in `content/site.json` (Booking and contact in the admin) is empty. Until one is set, the form shows a summary and says plainly that nothing was sent.
- **Stories:** `real` in `content/stories.json` (Student stories in the admin). Each story needs the student's agreement and a `consent` date, or it is not shown. Sample stories show while there is none and `showSamples` is on.

## Images

The full pack layout, file names and sizes are in `docs/image-prompts.md` §11 and `ARTWORK.md` (v1.4 section). Notes from the v1.4 review:

- **Hero (v1.5):** the hero uses the v1.3 files again: landscapes at 1600 and 2048 px, and cut-outs at 1296 and 2048 px. The hero and student PNGs in the v1.4 handoff package (`images-originals/hero`, `images-originals/students`) are the v1.4 pack images. The site does not use them; keep them only as a record.
- **Resolution:** the pack is smaller than the prompt targets. Backgrounds are 1536 px wide (target 2400). Nothing is enlarged, so photos are a little soft on large high-density screens. A larger re-export of any slot only needs `tools/import-images.py` run again and new srcset widths.
- **Gallery (v1.4 review, still true in v1.7):** most photos lead with a Sri Lankan woman in a lime or sage jumper. The three New Zealand photos are all laptop-at-a-table scenes.
- **People scale (v1.7):** hero cut-outs: a head is 16.7% of the cut-out's width (`--head-k`). Section head shares (tallest head, top of hair to chin, as a share of photo height): Why edventure 14% (both themes); Starting point light 16%, dark 19% (one frame for three tabs, so the largest head per theme; the other tabs show people slightly smaller); For parents light 18.5% (v1.8 photo), dark 14.5%. Gallery (`photoHead` in `app.js`): uk 31/24/26%, au 48/34/30%, nz 32/40/50%, ca 35/40/33%. Lead photos: UK 2, Australia 3, New Zealand 1, Canada 3.
- **v1.7 image notes:** `lf-uk-2` has a small visible mark in its bottom-right corner (it looks like the image tool's stamp; it was left as supplied, not edited out). In `lf-nz-1` the man in the red hoodie has a reddened right eye (colour from his hoodie). Both are worth regenerating. The supplied cut-outs were 96 to 99% opaque inside the figures; they were made fully opaque so the landscape does not show through.
- **Gallery framing:** the v1.7 gallery photos are much closer than the prompt pack's 17% target, so they show smaller than they could in the header and viewer. Regenerating them at the brief's framing would let them show larger.
- **Cut-outs:** alpha values of 245 or more were made fully opaque so the figures are solid.
- **Format:** WebP. AVIF would be about a third smaller, but iPhones on iOS 15 or older cannot show it, so it would need a WebP fallback for every picture. This is a possible next step.
- **Brand guide captions:** some images in the brand guide PDF carry caption labels. Do not copy those labels into the site or docs. See rule 3 above.
- **Prompt pack:** it aims for natural photographic results. Follow the image tool's terms and keep its records with the project files.

## Open questions for the owner

1. **Booking destination:** answered in v1.20 (decision 29): requests go to the admin's Inquiries inbox once the owner switches on **Collect inquiries here** (Inquiries › Booking form) and adds the hosting storage step. Which places should they go on to (email, Google Sheet, which CRM)? The owner sets these up under **Inquiries › Where they go**.
2. **Student stories:** sample stories are showing until real ones arrive; turn them off before launch (`SHOW_SAMPLE_STORIES`). Are there real stories, with consent, to show? For each: first name, home town, study city, destination, course, university, intake, their words, the date they agreed, and optionally their own photo. Photos for the sample stories are waiting for the owner (real stand-ins or students seen from behind).
3. **Logo:** answered by decision 38. The owner's logo was traced from their PNG and is used everywhere. Waiting for the designer's SVG ("I will upload later"): install it with `node tools/logo.js <file.svg>`.
4. **Optional:** AVIF copies, and higher-resolution images (the v1.7 set is 1,448 to 1,672 px wide).
6. **Regenerate?** `lf-uk-2` (corner mark), `lf-nz-1` (red eye) and, optionally, the gallery at the brief's wider framing.
5. **Hosting and domain:** not decided. The back-end prompt recommends Cloudflare Pages with Cloudflare Access sign-in (`docs/backend-prompt.md` §13).
7. **Going online (v1.19).** Answered: only the owner signs in, with GitHub. Hosting is assumed to be Cloudflare Pages. `main` has the work (decision 25). Still to do, by the owner: try the demo, follow `docs/hosting-setup.md`, and choose a domain. The original questions were:
   - hosting and the domain (suggested: Cloudflare Pages);
   - who signs in, and whether staff can save drafts without publishing;
   - how people sign in (suggested: a one-time email code with Cloudflare Access).

   Built with a default the owner can change:
   - European countries are compared one by one;
   - a paused destination's page shows an honest note;
   - more than six stops on a route picker scroll sideways. The other design, European countries folded under a Europe node, is available on request.
8. **The 26 new destinations (live since decision 27).**
   - **Before the site goes public:** check each one's official links and typical facts. Its checklist, the "To check" filter and the Overview list them.
   - **Photos:** ChatGPT prompts are in `docs/image-prompts-chatgpt.md`.
   - **The hero:** answered by decision 31: every destination outside Europe has its own scene (13).
8c. **Marketing tags (decision 34).** Which tools does the owner use? Paste their IDs in Marketing and SEO after setting the web address. Keep "Ask before tracking" on unless an adviser says otherwise. The privacy notice (decision 35) lists each tool once its ID is set.
8d. **Destination section photos (decision 34).** Answered by decision 36: all 152 photos still missing from the destination pages are installed. Optional: upscale them (Upscayl) and replace them in the admin for crisper photos.
8e. **Smaller hero landscape copies?** Answered no by decision 38 ("Do not lose the image quality"). Hero landscapes keep their 1,600 and 2,048 px copies; delays are fixed by loading photos in order.
8b. **The student guides (decision 33).** Before the site goes public, read each destination's guide against the official pages it links to and press "Checked today" (Student guide tab). Work and after-study rules change often; recheck them at least once a year.
9. **Section photos in the admin?** Replacing the home page's section background photos is not in the admin yet; Claude Code installs them.
10. **A privacy notice.** Answered by decision 35: the page is built. Still for the owner: add the email people write to about their details (Settings › Privacy notice), and check the months kept and the wording with an adviser (Sri Lanka's Personal Data Protection Act, No. 9 of 2022).

## How to check work

- `node test-logic.js`: 27 logic and content tests (v1.22 added marketing and SEO, and the privacy notice; v1.23 the logo, footer columns, the hero line's city and weather, the weather now, and photos in order).
- Serve with `python3 -m http.server 8765` and check in a browser at desktop and phone widths, in light and dark themes, with reduced motion and with touch.
- After any hero or animation change, test all three `parallax.js` modes. Measure smoothness at 2× pixel density with a 4× CPU slowdown, for example with Playwright and Chrome tracing. Count frames over 33 ms in one pass through all scenes, and compare against the previous version in alternating runs.
- `TESTS.md` lists what was checked for each version.

## Version history

- v1.0: hero, navigation, theme switch, all sections and tools.
- v1.1: cleanup after feedback, brand photo grades, moved to its own repository, legal name.
- v1.2: customer-journey rebuild after the hero; hero smoothness fix (compositor scroll animations, three layers per scene).
- v1.3: full-bleed photo backgrounds with fades, parallax and pointer effects, image prompt pack.
- v1.4: the supplied image pack in every slot, responsive WebP sizes, and this context file.
- v1.5: v1.3 hero images restored and fixed; Compare destinations redesigned as an interactive, student-focused table with no background photos.
- v1.6: Compare made compact; people in every photo sized to the hero standard; minimal hero slide indicator along the bottom.
- v1.7: the owner's new image set (backgrounds, gallery, hero cut-outs); people scale re-measured; gallery views sized per photo.
- v1.8: light-theme photos for Book a consultation (new `book-light` slot, light look in light mode) and For parents.
- v1.9: vertical slide indicator on the right; hero scenes load in order with placeholders and fade-in; smooth wheel scrolling; responsive fixes; interactive Student stories section for real stories.
- v1.10: labelled sample stories (first names only), a photo slot for each student's own cut-out photo, a one-row filter on phones, Student stories background photos, Starting point on the How it works route.
- v1.11: smooth cosine fades on all section photos; full-height section photos where the people scale allows.
- v1.12: hero student cut-outs 12% larger; the people-scale standard follows.
- v1.13: section photos load at full size (fixed `sizes`); stories photos as supplied; enhancement prompt.
- v1.14: six enhanced light-mode photos installed.
- v1.15: nineteen 2,000 px enhanced photos (section and gallery); longer fades.
- v1.16: destination pages redesigned in the home page's style; prompt for ten destination photos.
- v1.17: roomier Compare destinations; back-end prompt (destination switches, Europe and hero rules); image prompt for new destinations.
- v1.23: the owner's logo everywhere; the destination hero line with distance and weather (typical, and live on the host); photos loaded in order at full quality; two footer columns.
- v1.22: an audit and its fixes (hero loads just in time, fonts from the site, no layout shift), a page loader, Marketing and SEO in the admin (tags with consent, verification, a page per destination for search engines, 404, sitemap, share cards), photo places for destination pages with their prompts, no destination switcher on destination pages, and a privacy notice built from the site's settings.
- v1.21: a student guide on every destination page (eight topics, answers for parents, questions), researched from official sources and fetched only when a page opens; a Student guide tab in the admin. Also the self-playing hero (decision 32).
- v1.20: 26 researched destinations (all live); pages that work before photos arrive; a beginner-friendly, organized admin (help on every screen, a checklist per destination, filters, icons, a find box, a Photos contact sheet); where each photo goes; an Inquiries inbox with email, Google Sheets and CRM connections.
- v1.19: the admin online: GitHub sign-in for the owner only, drafts and publishing through GitHub, photos processed in the browser; setup steps in `docs/hosting-setup.md`.
- v1.18: the back end, phases 1 to 3: content in `content/` with a build step and shared checks; destination switches, European countries under Europe, 1 to 7 hero scenes; a local admin that matches the site; owner's guide `docs/admin-guide.md`.
