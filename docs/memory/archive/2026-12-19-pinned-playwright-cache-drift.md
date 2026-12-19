---
topic: "Pinned Playwright library is authoritative; the shared browser cache can drift"
importance: medium
category: warning
tags: [testing, playwright, browser-matrix, footgun]
created: 2026-12-19T22:20:46Z
model: kompis/qwen4-35b-a3b-ud-q4_k_xl
---

Playwright is pinned to 1.63.0 in `tests/package.json`, and each pin expects
exact browser builds (firefox-1543, webkit-2359). The shared cache drifted when
a different Playwright release updated it on 2026-12-10, so engine launches
failed until the pinned builds were reinstalled. Repair with
`cd tests && npx --no-install playwright install firefox webkit`. Run manual
browser work through the pinned library, never a globally installed CLI, and
write screenshots and snapshots inside `tests/artifacts/`.