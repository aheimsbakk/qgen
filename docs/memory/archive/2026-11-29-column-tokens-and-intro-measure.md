---
topic: "One header block carries the heading, the drawing, and the description"
importance: medium
category: decision
tags: [layout, css, tokens, header, typography]
created: 2026-11-29T14:05:00Z
model: kompis/qwen3.8-flash-next-iq3_s
---

The header is one block that holds the page heading and the page drawing in a row,
with the description as a plain block under that row. The block carries the same
max width as the panes and the footer, and those widths come from the tokens
`--settings-column` (460 px) and `--preview-column` (620 px), with
`--page-max-width` as their sum plus the grid gap. Nothing else measures the
paragraph.

Two earlier arrangements read wrong. A `65ch` measure left the paragraph's right
edge inside the preview column, tied to no column. A measure matched to the
settings pane aligned the text with that pane but kept it over the left half of
the page, which read as a caption for one column rather than for the page. Keeping
the paragraph as a sibling of the header and pushing it with a calculated left
margin also failed: the paragraph, the header, and the panes were three separate
boxes that could drift. `tests/e2e/responsive.test.js` measures the paragraph's
edges against the panes' box at 320, 390, 767, 768, and 1440 px.
