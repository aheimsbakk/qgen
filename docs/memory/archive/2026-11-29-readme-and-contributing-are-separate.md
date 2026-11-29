---
topic: "README.md is the user guide, CONTRIBUTING.md is the developer guide"
importance: high
category: preference
tags: [documentation, readme, contributing, rules]
created: 2026-11-29T15:20:00Z
model: kompis/qwen3.8-flash-next-iq3_s
---

`README.md` carries only what the tool does, what you can do with it, how to
start, how it behaves, its limits, and the privacy notes. A reader of that file
must not meet a test command.

`CONTRIBUTING.md` carries the repository layout, the fixture server command, the
unit and browser test commands, the decode round-trip tool, the `scripts/`
reference with arguments and exit codes, the environment variables the test
tooling reads, the deploy steps, and the order a change works through. Rule 24 of
`.opencode/RULES.md` points script documentation here, and rule 28 states the
split.

`BLUEPRINT.md`, `CODEBASE.md`, and `CHANGELOG.md` keep their own roles and are not
affected by the split. Version 0.7.2 made the split real: `README.md` went from
206 lines to 56, and the developer text moved unchanged.

When a change adds a script, an environment variable, or a test command, write it
into `CONTRIBUTING.md` in the same commit. When a change alters what a user can do
in the page, write that into `README.md`.
