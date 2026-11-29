---
topic: "Browser tooling must come from the pinned tests/node_modules, not the global CLI"
importance: medium
category: warning
tags: [testing, playwright, browser-tooling, footgun]
created: 2026-11-29T13:14:00Z
model: kompis/qwen3.8-flash-next-iq3_s
---

The Playwright library in `tests/package.json` is pinned, and the browser builds
in the shared cache match that pin. A globally installed `playwright-cli` is a
different release and asks for browser builds that are not installed, so it fails
before opening a page. Run manual browser work through the pinned library
instead: `cd tests && npx --no-install playwright cli ...`. Screenshots and
snapshots must be written inside the workspace, for example `tests/artifacts/`;
paths outside it cannot be read back.
