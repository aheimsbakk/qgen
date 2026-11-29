---
topic: "Control names stay short and never repeat the group heading above them"
importance: medium
category: preference
tags: [design, labels, naming, accessibility]
created: 2026-11-29T13:40:00Z
model: kompis/qwen3.8-flash-next-iq3_s
---

Interface names say what a control sets, not how it is set, and they do not
repeat the heading above them. "Foreground", "Background", and "Corners" beside
colour wells instead of "Code colour", "Background colour", and "Corner colour";
"Reuse foreground for corners" for the switch between them. Four controls that
sit directly under a heading which already names them — content type, module
shape, centre image kind, export size — carry no visible label at all: the name
moves to the control's accessible name, and the group heading's drawing stands in
place of the label's drawing. The group heading "Export" became "Export size" so
the size choice under it needs no label of its own.
