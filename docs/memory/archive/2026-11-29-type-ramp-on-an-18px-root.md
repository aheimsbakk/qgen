---
topic: "Type ramp hangs off an 18 px root so heading levels step visibly"
importance: medium
category: decision
tags: [typography, css, tokens, headings, accessibility]
created: 2026-11-29T14:20:00Z
model: kompis/qwen3.8-flash-next-iq3_s
---

`html` sets `font-size: 18px` in `src/css/base.css`, and every text size in
`tokens.css` is a rem value anchored on it: page heading 1.5rem (27 px), panel
heading 1.25rem (22.5 px), group heading and every control name 1rem (18 px), a
mark beside a name 0.94rem. Each heading level is at least 15 percent larger than
the level below it. The drawing beside a heading is sized with that level too: 22
px on a panel heading, 18 px on a group heading, 18 px in front of a control name.

The earlier ramp sat on the browser's 16 px root with body text raised to 1.125rem,
which put a panel heading at 20 px and a group heading at 18 px: two heading levels
eleven percent apart, both uppercase and tracked, so the levels read the same.
Notes now take the body size and carry their role by colour, as they do on the
author's other pages, instead of shrinking to 15 px.
`tests/e2e/identity.test.js` measures the four sizes in the browser and fails when
a step falls under 15 percent.
