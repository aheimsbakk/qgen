# Changelog

## [0.7.4] - 2026-12-23

- **why:** The 0.3.0 pane-switch entry cited `BLUEPRINT.md` section 11 for the
  768 px value, but section 12 states it. Section 11 never mentions the
  breakpoint, so the citation led readers nowhere.
- **model:** kompis/qwen4-35b-a3b-ud-q4_k_xl
- **tags:** docs, changelog, references

### Fixed

- `CHANGELOG.md`: the 0.3.0 pane-switch entry now cites `BLUEPRINT.md`
  section 12 (*Responsive contract*), the section that states the 768 px
  value. It cited section 11 (*Visual design*), which does not mention it.

## [0.7.3] - 2026-12-19

- **why:** The agentic framework was updated, and the project had to comply
  with the new rules. The sync script name and the self-contained reference
  rule both needed changes.
- **model:** kompis/qwen4-35b-a3b-ud-q4_k_xl
- **tags:** rules, scripts, docs, sync

### Changed

- `scripts/verify_codebase_sync.sh` is renamed to `scripts/verify-codebase-sync.sh`
  to follow the kebab-case naming rule and the framework's sync protocol.
- `CODEBASE.md` and `CONTRIBUTING.md` name the renamed script at every mention.
- `.opencode/RULES.md` adopts the updated framework: rule 29 bans task-local
  shorthand, and rules 19 and 20 require a shorthand grep before completion and
  before deleting a planning artifact.
- `AGENTS.md` and `.opencode/agents/vibe.md` point at the renamed sync script.

### Fixed

- `docs/memory/`: the browser-tooling entry claimed the shared cache always
  matched the pinned Playwright build. The cache had drifted to a Firefox build
  the pin does not use, so engine launches failed. The entry now records the
  repair command.

## [0.7.2] - 2026-11-29

- **why:** `README.md` carried both the user guide and the developer reference,
  so a reader who wanted to make a code met test commands and script notes. The
  new documentation rule in `.opencode/RULES.md` splits the two.
- **model:** kompis/qwen3.8-flash-next-iq3_s
- **tags:** documentation, readme, contributing, rules

### Added

- `CONTRIBUTING.md`: repository layout, the fixture server command, unit and
  browser test commands, the decode round-trip tool, the three scripts with
  their arguments and exit codes, the environment variables the test tooling
  reads, the GitHub Pages deploy steps, and the order a change works through.

### Changed

- `README.md`: keeps what the tool does, how to use it, how it behaves, and the
  privacy notes, and points at `CONTRIBUTING.md` for everything else. It is 56
  lines instead of 206. The developer text was moved, not rewritten.
- `CODEBASE.md`: the tree, delivery boundary, component mapping, and language
  rationale now name `CONTRIBUTING.md`.

### Fixed

- `CODEBASE.md`: the rationale described `text-wrap: balance` on the page
  description. That property is not in `src/css/layout.css`; the description is a
  plain block inside the header with no width, margin, or wrapping hint.

## [0.7.1] - 2026-11-29

- **why:** The agent definitions used the old OpenCode config keys, and the
  project rules put developer instructions in `README.md`. The framework files
  now use the current keys and separate user documentation from developer
  documentation.
- **model:** kompis/qwen3.8-flash-next-iq3_s
- **tags:** agents, rules, opencode-config, documentation

### Changed

- `AGENTS.md`: the CI/CD constraint now reads "No `.github` workflows."
- `.opencode/RULES.md`: rule 24 points script documentation at
  `CONTRIBUTING.md` instead of `README.md`, rule 26 names what each document
  carries, and new rule 28 keeps `README.md` user-facing and moves setup,
  build, test, script, and contribution notes to `CONTRIBUTING.md`.
- `opencode.json`: `autoupdate: false` becomes `update: "disable"`,
  `snapshot: true` becomes `snapshots: true`, the unused `lsp` key is dropped,
  and the commented MCP block uses the `servers` shape with `disabled`.
- `.opencode/agents/facts.md`, `.opencode/agents/linux-expert.md`,
  `.opencode/agents/reflect.md`, `.opencode/agents/vibe.md`: the `tools` map
  and `temperature` front matter is replaced by the `permissions` list of
  action, resource, and effect entries, with `task` renamed to `subagent` and
  `bash` to `shell`.
- `.opencode/agents/vibe.md`: task tracking now points at the `todo-txt` skill
  and `todo.txt` instead of a `TodoWrite` tool.
- `.opencode/skills/todo-txt/SKILL.md`: adds the `duehr:HHMM` deadline time,
  requires `LC_ALL=C sort` so ordering does not depend on the machine's locale,
  and corrects the worked example.
- `.opencode/skills/wrap-up/SKILL.md`: the gitignore rule is shortened to name
  documentation directories in general.

## [0.7.0] - 2026-11-29

- **why:** The page carried a menu, an About dialog, and styling of its own. It
  now follows the visual language used across the author's other tools: woods
  colours, a header with a description, a footer with the credits, and a phone
  layout that hides nothing.
- **model:** kompis/qwen3.8-flash-next-iq3_s
- **tags:** qgen, design, palette, icons, typography, responsive

### Added

- `src/css/tokens.css`: woods palette (white page, tinted panels, dark green
  action colour, brown drawings), column widths, and an 18 px type ramp — page
  heading 1.5rem, panel heading 1.25rem, group heading 1rem.
- `src/js/ui/icons.js`: field key to drawing id, plus the inline drawing builder
  the dynamic form needs.
- `src/css/decor.css`: faint panel corner drawings, inner depth, hover colour,
  and a forced-colours fallback.
- `src/index.html`: an SVG symbol sprite with 31 outline drawings, a header block
  holding the title, drawing, and description, and a footer naming the author,
  blog, and source.
- `tests/unit/icons.test.js` and `tests/e2e/identity.test.js`: sprite and
  catalogue drift, page identity, control names, heading steps, stacked panes.

### Changed

- `src/index.html`: control names shortened to `Foreground`, `Background`,
  `Corners`, `Reuse foreground for corners`, and `Export size`; four controls
  named by the heading above them now carry `aria-label` instead of a label.
- `src/css/layout.css`: the two panes stack below 768 px, settings first; the
  footer reads `Created by: Arnulf Heimsbakk` and keeps link labels on one line.
- `src/css/states.css`: the drawn code takes `min(100%, 512px, max(200px,
  calc(100vh - 450px)))`, so the preview panel no longer scrolls its own content
  and hides the export controls.
- `tests/e2e/responsive.test.js`: measures 320, 390, 767, 768, and 1440 px for
  stacking, a missing pane switcher, and sideways scroll.

### Fixed

- `src/index.html`, `src/js/ui/icons.js`: every drawing reference now carries the
  symbol view box, so the 40 px header drawing is no longer cropped in Firefox
  and WebKit.
- `src/css/layout.css`, `src/css/components.css`: the page no longer scrolls 4 px
  sideways at 320 px, and a switch is drawn 26 px inside a 44 px row.

### Removed

- `src/js/ui/dialogs.js`, `tests/e2e/dialogs.test.js`, the menu button, and the
  About dialog: the credits moved to the footer.
- `src/js/ui/tabs.js`, the tab strip, and the `mobile_view` state key: a phone
  shows both panes stacked, so nothing needs switching.

## [0.6.3] - 2026-10-08

- **why:** The About credit ran onto one line, because HTML collapses the
  source newlines between the sentences.
- **model:** kompis/qwen3.8-flash-next-iq3_s
- **tags:** qgen, about, formatting

### Fixed

- `src/index.html`: the About credit now breaks onto three lines — author,
  homepage, and source — with `<br>` between them.

## [0.6.2] - 2026-10-08

- **why:** The About box named the author and homepage only, so readers had no
  link to the source. Both links were plain text or a single anchor.
- **model:** kompis/qwen3.8-flash-next-iq3_s
- **tags:** qgen, about, links

### Changed

- `src/index.html`: the About dialog now shows the homepage
  (<https://sanntid.org>) and the source repository
  (<https://github.com/aheimsbakk/qgen>) as clickable links with
  `rel="noopener"`.
- `BLUEPRINT.md`: the product identity line records both links.

## [0.6.1] - 2026-10-07

- **why:** The README led with developer commands, so a visitor looking for
  the app had to dig. The site also moved to a custom domain
- **model:** kompis/qwen3.8-flash-next-iq3_s
- **tags:** docs, readme, deployment

### Changed

- `README.md`: user content leads — live link (<https://sanntid.org/qgen/>),
  what the app does, a three-step start, behaviour, privacy, and the limit of
  one QR code. The developer and script reference moved below under "For
  developers", since `RULES.md` #24 keeps script docs in this file.
- `README.md`: the deploy section names the custom domain instead of the
  `github.io` host.
- `CODEBASE.md`: the README annotation matches the new order.

## [0.6.0] - 2026-10-07

- **why:** Picking the Emoji centre image left the Symbol field empty, so the
  user saw no example of what the control does
- **model:** kompis/qwen3.8-flash-next-iq3_s
- **tags:** qgen, overlay, emoji, defaults

### Added

- `OVERLAY_EMOJI_EXAMPLE` in `src/js/core/state-rules.js`: the smiley
  (U+1F642) that fills the Symbol field.
- `tests/e2e/browser.test.js`: the overlay scenario checks that the Symbol
  field shows the smiley after the kind switches to Emoji.

### Changed

- `src/js/core/state-store.js`: switching the overlay kind to `emoji` now
  fills the smiley example. Switching to `none` or `image` still clears
  content.
- `src/js/ui/panel-sync.js`: the Symbol field mirrors the store's symbol.
  Writes that match the field are skipped, so the caret stays put while the
  user types.
- `src/index.html`: the Symbol placeholder now reads "For example: 🙂".

## [0.5.0] - 2026-10-07

- **why:** A push to `main` should publish the site on its own, with no
  manual deploy step
- **model:** kompis/qwen3.8-flash-next-iq3_s
- **tags:** ci-cd, github-pages, deployment

### Added

- `.github/workflows/deploy-pages.yml`: on a push to `main` or a manual run,
  uploads `src/` as the Pages artifact and deploys it. The app needs no build
  step, so the folder ships as-is. Actions carry explicit versions:
  checkout v7.0.1, upload-pages-artifact v5.0.0, deploy-pages v5.0.1.
- `README.md`: a "Deploy to GitHub Pages" section covers the one-time Pages
  source setting and the site address.

### Changed

- `AGENTS.md`: the CI/CD rule now allows one workflow, the Pages deploy.
- `CODEBASE.md`: the tree, delivery boundary, specifications, and entry
  points list the workflow.
- `scripts/verify_codebase_sync.sh`: also checks `.github/` paths named in
  `CODEBASE.md`.

## [0.4.1] - 2026-10-05

- **why:** The Module size slider offered finer settings than the blueprint
  declares, so the interface and the specification disagreed
- **model:** kompis/qwen3.8-flash-next-iq3_s
- **tags:** qgen, slider, testing

### Fixed

- `src/index.html`: the Module size slider now steps by 0.1, the value
  `BLUEPRINT.md` §4.2 declares. It stepped by 0.05, so it offered settings the
  state tree does not allow.
- `tests/e2e/browser.test.js`: the shape scenario reads the slider's `step` and
  checks that an off-grid value such as 0.14 snaps back to 0.1.

## [0.4.0] - 2026-10-05

- **why:** Show the payload limit before the user hits it, drop a guard that
  could never fire, and cover the dialog close paths no test reached
- **model:** kompis/qwen3.8-flash-next-iq3_s
- **tags:** qgen, capacity, overlay, testing

### Added

- `src/index.html`, `src/js/ui/form-renderer.js`, `src/css/components.css`: a
  capacity line under the field form shows the payload length and the largest
  payload one code holds at the level in use. It takes the danger colour when
  the payload passes the limit.
- `payloadMeter()` in `src/js/core/render-pipeline.js`: reports `chars`,
  `limit`, `level`, and `mode` on every attempt, including one that fails.
  `tests/unit/render-pipeline.test.js` pins the numbers and the order of
  results the interface sees.
- `tests/e2e/dialogs.test.js`: eight checks that the About dialog closes on a
  backdrop click and the menu closes on a click outside it, in Firefox and
  WebKit at desktop and phone widths. Neither path had a test.

### Changed

- `BLUEPRINT.md` §3.2: the ordering guarantee now says one attempt runs at a
  time, which is what the code does. It described a sequence number the
  pipeline never used.

### Fixed

- `src/js/core/render-pipeline.js`: removed the sequence guard, `lastResult`,
  and `lastSymbol`. `renderNow()` encodes and paints before it returns, so the
  check could never be true.
- `src/index.html`: the Centre size slider now steps by 1%, the value
  `BLUEPRINT.md` §4.2 states. It stepped by 5%, and the browser snapped any
  value set on it to the nearest 5%.

## [0.3.0] - 2026-10-05

- **why:** Put export next to the code it exports, and make the layout match the blueprint
- **model:** kompis/qwen3.8-flash-next-iq3_xxs
- **tags:** qgen, layout, responsive, export, testing

### Added

- `tests/e2e/responsive.test.js`: four checks that open the page at 767 px and
  768 px in Firefox and WebKit and assert which panes and the tab strip show.
  Nothing guarded the breakpoint before, which is how it drifted to 720 px.
- `src/css/layout.css`: the sticky preview panel gets `max-height` and
  `overflow-y: auto` on desktop. The export controls made the panel taller than
  a short window, and a sticky panel hid its own buttons.
- `docs/memory/`: recorded that the 768 px value is written twice in CSS and
  must change in both places.

### Changed

- `src/index.html`: the Export group moved from the settings pane to the preview
  pane, below the image. The mobile tab is now "Preview & Export". Control ids
  are unchanged, so `bindings.js` and `export-service.js` needed no edit.
- `src/css/layout.css` and `src/css/states.css`: the pane switch now happens at
  768 px, the value `BLUEPRINT.md` section 12 states. It was 720 px. Viewports
  between 721 and 767 px now get the single-pane layout.
- `src/css/components.css` and `src/css/states.css`: the Settings and Preview &
  Export tabs look like buttons. Full border, full radius, and a filled accent
  for the selected tab, matching `.button-primary`.
- `src/css/layout.css`: the tab strip keeps 16 px above and below the tabs, and
  the divider line above the Export heading is gone. Groups are separated by
  space alone, as elsewhere on the page.

### Fixed

- `src/index.html`: the Settings tab starts with the `is-active` class, so the
  selected tab no longer fades in from white over 120 ms on load.
- `tests/e2e/browser.test.js`: the save and copy scenarios switch to the preview
  pane first. On phone viewports the export buttons now live in a hidden pane,
  and the click timed out.

## [0.2.0] - 2026-10-05

- **why:** Deliver the QR generator the v0.1 blueprint describes
- **model:** kompis/qwen3.8-flash-next-iq3_xxs
- **tags:** qgen, qr-code, testing, accessibility

### Added

- `src/`: the delivered app. `src/index.html`, five stylesheets in `src/css/`,
  and modules in `src/js/core`, `src/js/qr`, `src/js/render`, and `src/js/ui`.
  No runtime dependency and no network request.
- `src/js/qr/`: QR engine written from scratch. Mode and version selection, bit
  assembly, Reed-Solomon coding over GF(256), BCH format and version words,
  mask scoring, and matrix construction.
- `tests/unit/`: 55 checks for BCH words, Reed-Solomon roots, encoder limits,
  state rules, the render pipeline, export fallbacks, and a static scan that
  proves `src/` loads nothing external.
- `tests/e2e/`: 47 checks. `browser.test.js` runs 11 scenarios in Firefox and
  WebKit at desktop and phone viewports. `decode-round-trip.test.js` decodes
  rendered symbols with OpenCV. `tests/helpers/static-server.js` serves `src/`
  for the tests and for local use.

### Changed

- `BLUEPRINT.md`: the capacity table now holds the specification values 7089
  numeric and 1852 alphanumeric.
- `CODEBASE.md` and `README.md`: describe the files and commands that exist now,
  including `scripts/verify_codebase_sync.sh`.
- `docs/memory/`: recorded the test runner choice, the matrix phone flag, and
  the whole-pixel drawing rule.

### Fixed

- `src/js/render/surface.js`: module edges are whole pixels. Fractional edges
  drew anti-aliased borders that scanners could not read.
- `src/js/core/state-store.js`: a write that changes nothing no longer notifies
  subscribers, and `rememberPayload` stores the export payload without starting
  another render.
- `src/js/core/export-service.js`: a copy failure no longer repeats a period in
  its message.
- `tests/helpers/browser-matrix.js`: sessions carry a `phone` flag. The WebKit
  phone entry is named `webkit-mobile`, so name-based checks skipped phone steps.

## [0.1.0] - 2026-10-05

- **why:** Define the QGen architecture before writing any application code
- **model:** kompis/qwen3.8-flash-next-iq3_xxs
- **tags:** blueprint, codebase-map, architecture, qr-code

### Added

- `BLUEPRINT.md`: language-agnostic specification for QGen v0.1, covering the
  eight content types, the from-scratch QR symbol engine, the state tree,
  payload contracts, error boundaries, accessibility rules, and the test
  strategy.
- `CODEBASE.md`: file map for `src/` and `tests/`, with entry points, naming
  rules, file size budgets, and the Playwright and uv tooling choices.
- `VERSION` file to hold the project version.
- `scripts/bump-version.sh` to raise the version by patch, minor, or major.
- `scripts/validate-changelog.sh` to check that `CHANGELOG.md` matches
  `VERSION` and carries the why, model, and tags bullets.
- `docs/memory/INDEX.md` and four archive entries recording the v0.1 decisions.

### Changed

- `.gitignore` now excludes `node_modules/`, Playwright output, Python caches,
  `.env`, and `.qa-error.log`. The `tmp` reference folder stays ignored.
