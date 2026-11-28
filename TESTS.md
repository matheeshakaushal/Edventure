# edventure v1.4.1 verification

Checked in headless Chrome at 1440 × 900 and 390 × 844.

- Every hero scene shows the original landscape and student pair on desktop and phone, with the original phone framing. The hero markup and image files match v1.3 exactly, and every referenced image file exists.
- Hero in all three modes: compositor rail travel, script fallback and reduced motion all pass.
- The compare section shows the original landscapes. All 16 section effect checks and the interaction checks pass with no console errors. `node test-logic.js` passes all 11 logic tests.
- `tools/import-images.py` skips the hero and cut-out folders without `--hero` (checked on a scratch copy).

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
