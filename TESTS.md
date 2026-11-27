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
