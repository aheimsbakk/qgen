---
topic: "Responsive breakpoint is 768 px and lives in one stylesheet"
importance: medium
category: warning
tags: [responsive, css, breakpoint, drift]
created: 2026-10-05T18:36:39Z
model: kompis/qwen3.8-flash-next-iq3_xxs
---

`BLUEPRINT.md` fixes the pane switch at 768 px, but the shipped CSS used 720 px
until it was corrected. Plain CSS media queries cannot read a custom property, so
the value is written as a literal. It used to appear in `src/css/layout.css` and
`src/css/states.css`; with the pane switcher removed, `src/css/layout.css` is now
the only place it is written. If a state rule ever needs the same boundary, write
it once and let `tests/e2e/responsive.test.js` guard both sides: it opens the page
at 320, 390, 767, 768, and 1440 px in Firefox and WebKit.
