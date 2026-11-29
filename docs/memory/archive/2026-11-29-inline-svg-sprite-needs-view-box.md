---
topic: "Same-document SVG use references need a view box on the referencing svg"
importance: medium
category: warning
tags: [icons, svg, css, firefox, webkit, footgun]
created: 2026-11-29T13:14:00Z
model: kompis/qwen3.8-flash-next-iq3_s
---

Every `<svg>` that pulls a drawing out of the sprite in `src/index.html` with
`<use href="#icon-...">` must carry the same `viewBox="0 0 24 24"` as the
`<symbol>`. Without it Firefox and WebKit scale the drawing to its own intrinsic
size, so the 40 px header drawing overflowed its element and was cropped. The
same rule applies to the `svg` elements that `src/js/ui/icons.js` builds. The
sprite root is sized to zero and clipped rather than set to `hidden`: a
`display: none` root can stop the references from painting at all.

`tests/e2e/identity.test.js` measures the drawn size of the visible label and
heading drawings, which catches a missing view box.
