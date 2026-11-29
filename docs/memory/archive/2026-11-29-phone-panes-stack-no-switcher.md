---
topic: "Phone widths stack both panes; the pane switcher is removed"
importance: high
category: decision
tags: [responsive, layout, tabs, state, accessibility]
created: 2026-11-29T14:25:00Z
model: kompis/qwen3.8-flash-next-iq3_s
---

Below 768 px the settings pane and the preview pane stack in reading order, both
visible, the preview with its export controls below the fields. The page carries no
pane switcher at any width: the tab strip, the switcher module, its two buttons, and
its interface state key are deleted rather than left unused.

Reason: the switcher existed to fit two panes into one phone screen, and it made
half the page disappear. Combined with a height-capped sticky preview panel that
scrolled its own content, the save and copy controls could be unreachable without
an obvious gesture. Scrolling one column is the normal way to read a phone page.

The preview panel no longer caps its height or scrolls internally either. The drawn
code is sized `min(100%, 512px, max(200px, calc(100vh - 450px)))`, so the panel's
heading, code, symbol note, and export controls fit the window, and a short window
draws a smaller code instead of hiding controls.
`tests/e2e/responsive.test.js` asserts that no switcher element exists, that both
panes are visible at 320, 390, 767, 768, and 1440 px, and that the preview pane sits
below the settings pane below the breakpoint and beside it above.
