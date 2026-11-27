# edventure website v1.1

Study abroad planning for students in Sri Lanka. Built to the edventure Brand Guidelines 2.0: lowercase name, Crimson / Lime / Slate palette, Sora headings and DM Sans body, route-line motifs, WCAG 2.2 AA contrast.

## Open and edit

Open `index.html` in a desktop browser, or serve the folder as a static site (for example `python3 -m http.server`). Keep `styles.css`, `app.js`, `parallax.js` and `assets/` beside it.

- `node test-logic.js` runs the planning-tool logic checks.
- `node build-preview.js <output.html>` builds a single self-contained preview file with every image embedded. The output is ignored by git.
- `python3 tools/grade.py` regrades the content images from the originals in `assets/` (needs numpy and Pillow).

## What changed from v0.9.23

**Hero (design kept, motion rebuilt).** Same scroll-driven destinations, with the title set between the backdrop and the students. `parallax.js` was rewritten: a time-based spring eases the scenes toward the scroll position, only transforms and opacity change each frame, and only on the two visible scenes. Accessibility state changes only when the active scene changes (the old version toggled `inert` and attributes every frame, which caused the stutter). Scenes settle with an eased scroll, which stops the moment you touch the wheel, trackpad or keyboard. Subtle pointer depth on desktop and a one-time entrance animation.

**Scroll indicator.** A route rail on the right with a node per destination, a progress line and a 01 / 05 counter. Nodes are buttons that travel to that scene. A "Scroll to travel" cue sits bottom left and becomes "Continue to your plan" on the last scene.

**Navigation.** Floating glass bar that reads light-on-dark over the hero and switches to a solid panel after it. Sliding hover/active indicator, scroll-spy, page progress line, hides on scroll down and returns on scroll up. Destinations opens a mega menu with images. Mobile gets an animated menu sheet with destination cards.

**Theme toggle.** A real switch (`role="switch"`) with a lime sun thumb that slides to a moon on a starry track. The theme change reveals as a circle from the switch where the browser supports View Transitions. Theme is applied before first paint to avoid flashing.

**New sections.** Start here (five common questions, each with an animated diagram, advice and the matching tool), Destination explorer (hover-preview list), Application journey (restyled as a route), Planning tools (live first-year estimate in LKR plus six tool cards), Campus life (a day on campus timeline plus filterable gallery and lightbox), How we advise (route list that draws as you scroll), FAQ (animated accordion) and a closing call to action.

**Reduced motion.** With `prefers-reduced-motion`, the hero is no longer pinned (the rail switches scenes instantly), and reveals, parallax, previews and decorative loops are off.

## v1.1 changes

- Hero switching: landscapes now load a 1600 px version first (the 2752 px file only on large, high-density screens), all hero images are decoded once the page is idle, and the next and previous scenes are painted ahead of time. Only position and fade change per frame, with no blur or shadow filters over the moving layers.
- The navigation progress line is removed. The hero indicator is a quiet column of small dots, with the name shown on hover.
- Sections use one heading layout, smaller headings and tighter spacing. How we advise is now four interactive cards beside an image.
- Content images are graded in the two brand photography styles: Lime Fusion (`assets/lf-*.webp`, daylight campus) for the gallery, destination cards and daytime moments, and Crimson × Midnight (`assets/cm-*.webp`, evening and focused study) for the journey and evening moments. The originals are kept beside them.

## Content notes

- Copy makes no claims about admissions, scholarships, partners, outcomes or fees. Visa and work-rights content points to official government pages.
- No official logo master was supplied, so the name is set as text in Sora.
- The footer legal line reads "Edventure (PVT) Ltd · Sri Lanka". The company name keeps its capitals, and the brand name elsewhere stays lowercase.
- The quick estimate uses only the figures and exchange rate the visitor enters. Nothing is stored or sent.
