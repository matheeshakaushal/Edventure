# edventure website

Static site, no build step: `index.html`, `styles.css`, `app.js` (sections, tools, routing), `parallax.js` (scroll-driven hero), `assets/`.

## Commands

- Serve: `python3 -m http.server 8765`, then open http://localhost:8765
- Logic tests: `node test-logic.js`
- Standalone preview: `node build-preview.js out.html` (not committed)
- Regrade content images: `python3 tools/grade.py`

## Brand rules (edventure Brand Guidelines 2.0)

- Always write the brand name in lowercase: "edventure". The one exception is the legal company name, written exactly "Edventure (PVT) Ltd" (footer).
- Colours: Crimson #E7474B, Lime #B8D856, Slate #252B31. Put white text on Deep Red #C92F3C, never on Crimson.
- Type: Sora 600–700 for headings, DM Sans for body.
- Meet WCAG 2.2 AA contrast and keyboard access. Respect `prefers-reduced-motion`.
- Use route-line motifs (lines and nodes) for decoration.
- Content photos use the two brand styles: Lime Fusion (`assets/lf-*`) and Crimson × Midnight (`assets/cm-*`).
- Make no claims about admissions, scholarships, partners, results or fees that are not verified. Visa and work-rights content links to official government pages.
- Do not label or describe any image as AI-generated, in the site or in the docs.

## Hero performance

The hero must stay smooth when scenes switch. Animate only `transform` and `opacity`, never put `backdrop-filter` or `filter: drop-shadow` over moving hero layers, and change accessibility attributes only when the active scene changes, not every frame.
