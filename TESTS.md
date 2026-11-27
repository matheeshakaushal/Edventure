# edventure v1.1 verification

Checked in headless Chrome at 1440 × 900 and 390 × 844, light and dark themes, and with reduced motion.

- No console errors or warnings across the homepage, a country page, the Europe guide, dialogs and the lightbox.
- Hero: scenes crossfade during scroll, rail click travels to the chosen scene, scrolling stops settle into a full scene, reduced motion switches scenes in place.
- Navigation: mega menu, mobile sheet, theme switch (aria-checked updates, theme persists), scroll-spy and hide-on-scroll.
- Sections: question tabs (mouse and arrow keys), live estimate (18,000 + 12,000 + 2,500 GBP at 390 = LKR 12,675,000), destination preview, day timeline, gallery filters and lightbox, FAQ.
- Standalone preview: all 12 gallery images load from the embedded data.
- `node test-logic.js`: all 11 logic tests pass.
- Contrast pairs checked: Deep Red #C92F3C on Paper 5.07:1, white on Deep Red 5.31:1, Muted Ink on Soft Mist 5.5:1, Slate on Lime 8.85:1, Rose on Dark Base 10.78:1.

Not covered: Safari and Firefox on real devices, and screen-reader walkthroughs.
