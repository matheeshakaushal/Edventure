# edventure website

Static site, no build step: `index.html`, `styles.css`, `app.js` (sections, tools, routing), `parallax.js` (scroll-driven hero), `assets/`.

Project memory: `docs/PROJECT-CONTEXT.md` holds the owner's decisions, open questions and image notes. Read it at the start of a session and update it when something is decided.

## Commands

- Serve: `python3 -m http.server 8765`, then open http://localhost:8765
- Logic tests: `node test-logic.js`
- Standalone preview: `node build-preview.js out.html` (not committed)
- Import an image pack: `python3 -I tools/import-images.py <pack folder>` (PNG files named by slot, see `docs/image-prompts.md` §13). It skips the hero unless you add `--hero`.

## Brand rules (edventure Brand Guidelines 2.0)

- Always write the brand name in lowercase: "edventure". The one exception is the legal company name, written exactly "Edventure (PVT) Ltd" (footer).
- Colours: Crimson #E7474B, Lime #B8D856, Slate #252B31. Put white text on Deep Red #C92F3C, never on Crimson.
- Type: Sora 600–700 for headings, DM Sans for body.
- Meet WCAG 2.2 AA contrast and keyboard access. Respect `prefers-reduced-motion`.
- Use route-line motifs (lines and nodes) for decoration.
- Photos use the two brand styles: Lime Fusion (daylight, light theme and the destination gallery `assets/lf-*`) and Crimson × Midnight (evening, dark theme).
- Section backgrounds (`assets/bg/`, each with a `-960w` copy for phones) are full-bleed photos that fade into the section colour (`--bg`). Light theme slots use Lime Fusion, dark theme slots and `book` use Crimson × Midnight. Theme-specific pictures use `<source data-dark media="not all">`, switched in `setTheme`. Keep text on the solid part of a fade or on a card. Prompts for every slot are in `docs/image-prompts.md`.
- Make no claims about admissions, scholarships, partners, results or fees that are not verified. Visa and work-rights content links to official government pages.
- Logo: none supplied yet, so the wordmark is text in Sora. Prompts for a new logo are in `docs/logo-prompts.md`.
- Do not label or describe any image as AI-generated, in the site or in the docs.
- Never invent testimonials, statistics or ratings. The stories section in `app.js` stays empty until real, consented stories are supplied.

## Booking form

The consultation form posts nowhere until `CONTACT` in `app.js` has an `endpoint`, `whatsapp` number or `email`. Until then it shows a summary and says nothing was sent. Keep that honesty if you change it.

## Hero performance

The hero must stay smooth when scenes switch.

- `parallax.js` runs in three modes: compositor (CSS scroll-driven animations, keyframes generated in script), script fallback (spring engine) and static (reduced motion). Test all three after any change.
- Animate only `transform` and `opacity`. Never put `backdrop-filter` or `filter` over moving hero layers.
- Keep three layers per scene (landscape with its grade painted inside, title, students) and the single shared `.stage-shade`. Do not add per-scene full-screen layers.
- Keep hero images at 2,048 px wide or less.
- The hero uses the owner's original landscapes and student cut-outs (`assets/scene-*`, `assets/students-*`). Do not replace them unless the owner asks.
- Change accessibility attributes only when the active scene changes, not every frame.
- Anywhere on the page, avoid infinite animations of properties other than `transform` and `opacity`. They repaint every frame and slow the hero.
- Section backgrounds follow the same rules: scroll parallax animates `transform` on `.bleed-media`, pointer depth writes `translate` on `[data-depth]`, and fades are static. Pointer effects run only for a mouse with motion allowed (`.pointer-fx`).
