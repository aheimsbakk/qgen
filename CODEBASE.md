# QGen — Codebase Map

Maps the components in `BLUEPRINT.md` to physical files. This document covers
implementation mapping only. Architectural reasoning lives in `BLUEPRINT.md`.

Status: implemented. Every path listed here exists and is checked by
`scripts/verify_codebase_sync.sh`.

---

## 1. Delivery Boundary

| Group | Paths | Shipped to users |
|---|---|---|
| Application | `src/` | Yes |
| Test and verification tooling | `tests/`, `scripts/` | No |
| Deployment workflow | `.github/workflows/` | No, runs on GitHub runners |
| Reference proof of concept | `/work/tmp/qgen_qr_code_generator.html` | No, read-only reference |
| Documentation | `BLUEPRINT.md`, `CODEBASE.md`, `README.md`, `CONTRIBUTING.md`,
  `docs/memory/` | No |

`src/` contains no test file, no build output, and no third-party code.

---

## 2. Repository Tree

```
/work
├── AGENTS.md
├── BLUEPRINT.md
├── CHANGELOG.md                           version history, Keep a Changelog format
├── CODEBASE.md
├── CONTRIBUTING.md                        setup, test commands, scripts, deploy, contribution order
├── README.md                              user guide only
├── VERSION                                MAJOR.MINOR.PATCH
├── .gitignore                             test artifacts, Python env, node_modules
├── .github/
│   └── workflows/
│       └── deploy-pages.yml               publishes src/ to GitHub Pages on push to main
├── docs/
│   └── memory/                            session decisions and index
├── scripts/
│   ├── bump-version.sh                    raise the version in VERSION
│   ├── validate-changelog.sh              check CHANGELOG.md against VERSION
│   └── verify_codebase_sync.sh            checks every path listed here exists
├── src/                                   delivered application
│   ├── index.html                         landing page, single page of the app
│   ├── css/
│   │   ├── tokens.css                     colour, space, radius, type, and column tokens
│   │   ├── base.css                       reset, typography, focus styles
│   │   ├── layout.css                     header, description, stacked panes, breakpoint, footer
│   │   ├── components.css                 icon drawings, fields, colour wells, buttons
│   │   ├── states.css                     preview empty, invalid, error states, print view
│   │   └── decor.css                      panel drawings, inner depth, hover colour, forced colours
│   └── js/
│       ├── main.js                        application bootstrap and wiring
│       ├── core/
│       │   ├── state-store.js             sole state owner, clamps, notify
│       │   ├── state-rules.js             field rules, clamps, enum lists
│       │   ├── schema-registry.js         8 content types: specs, defaults, rules
│       │   ├── render-pipeline.js         debounce, one attempt at a time, capacity meter
│       │   └── export-service.js          high-res render, file save, clipboard
│       ├── qr/
│       │   ├── tables.js                  EC block table, alignment coords, version info
│       │   ├── bit-buffer.js              bit and codeword assembly
│       │   ├── mode-selector.js           numeric, alphanumeric, byte choice
│       │   ├── version-selector.js        smallest fitting version
│       │   ├── data-encoder.js            segments, terminator, padding
│       │   ├── bch.js                     format and version BCH codewords
│       │   ├── reed-solomon.js            GF(256) arithmetic, block splitting
│       │   ├── matrix.js                  function patterns and data placement
│       │   ├── masking.js                 8 masks, penalty rules, selection
│       │   └── encoder.js                 engine orchestrator, symbol output
│       ├── render/
│       │   ├── surface.js                 canvas sizing, integer module edges
│       │   ├── painter.js                 module shapes, colour mapping
│       │   └── overlay.js                 backing plate, emoji, image compositing
│       └── ui/
│           ├── dom-refs.js                element lookup registry
│           ├── icons.js                   field key to drawing id, inline drawing builder
│           ├── bindings.js                control events to state commands
│           ├── form-renderer.js           dynamic field form build, label drawings, errors
│           ├── panel-sync.js              control visibility from state
│           ├── preview-states.js          ready, empty, invalid, error switching
│           └── toasts.js                  transient feedback messages
└── tests/                                 verification tooling, never shipped
    ├── package.json                       node:test plus pinned Playwright library
    ├── package-lock.json                  locked versions
    ├── helpers/
    │   ├── static-server.js               Node built-in http server for src/
    │   ├── browser-matrix.js              Firefox and WebKit contexts, desktop and phone
    │   ├── decoder.js                     bridge to the uv decoder tool
    │   └── qr-inspect.js                  format and version bit read-back
    ├── unit/
    │   ├── bch.test.js                    published BCH worked examples, codeword distance
    │   ├── reed-solomon.test.js           GF(256) roots and interleaved block counts
    │   ├── qr-encoder.test.js             mode, version, mask, capacity, function patterns
    │   ├── schema-registry.test.js        payload formats and validation rules
    │   ├── state-store.test.js            clamping, rejection, notification
    │   ├── render-pipeline.test.js        debounce, sequence guard, export payload
    │   ├── export-service.test.js         clipboard fallback and failure wording
    │   ├── icons.test.js                  drawing catalogue checked against the page sprite
    │   └── dependency-free.test.js        static proof that src/ loads nothing external
    ├── e2e/
    │   ├── browser.test.js                scenario suite over the browser matrix
    │   ├── decode-round-trip.test.js      rendered PNGs decoded by the independent tool
    │   ├── identity.test.js               header, footer, drawings, and the withheld decoration sheet
    │   └── responsive.test.js             stacked panes below 768 px, no switcher, no sideways scroll
    └── tools/
        └── decoder/
            ├── pyproject.toml             pinned decoder tool dependencies
            ├── uv.lock                    locked versions
            ├── decode_png.py              PNG in, decoded payload JSON out
            └── matrix_to_png.py           symbol dump in, PNG out
```

Test runs write generated dumps and PNGs to `tests/artifacts/`, which is ignored.

---

## 3. Component to Path Mapping

| Blueprint component | Physical path |
|---|---|
| App shell, header, description, stacked panes, footer | `src/index.html`, `src/css/layout.css` |
| Page header | `src/index.html`, `src/css/layout.css` |
| Site footer | `src/index.html`, `src/css/layout.css` |
| Content panel | `src/js/ui/form-renderer.js`, `src/css/components.css` |
| Style panel | `src/index.html`, `src/js/ui/panel-sync.js` |
| Overlay panel | `src/index.html`, `src/js/ui/panel-sync.js` |
| Preview panel and states | `src/index.html`, `src/js/ui/preview-states.js`, `src/css/states.css` |
| Export bar | `src/index.html`, `src/css/layout.css`, `src/css/components.css`, `src/js/core/export-service.js` |
| Drawings and drawings map | `src/index.html` (sprite), `src/js/ui/icons.js`, `src/css/components.css` |
| Feedback surface | `src/js/ui/toasts.js`, `src/css/states.css` |
| Field error surface | `src/js/ui/form-renderer.js`, `src/css/components.css` |
| Capacity meter | `src/index.html`, `src/js/ui/form-renderer.js`, `src/css/components.css` |
| Decoration surface | `src/css/decor.css` |
| Control bindings | `src/js/ui/bindings.js` |
| Responsive stacking at 768 px | `src/css/layout.css` |
| State store | `src/js/core/state-store.js` |
| Validation and clamp rules | `src/js/core/state-rules.js` |
| Schema registry | `src/js/core/schema-registry.js` |
| Render pipeline | `src/js/core/render-pipeline.js` |
| Export service | `src/js/core/export-service.js` |
| Mode selector | `src/js/qr/mode-selector.js` |
| Version selector | `src/js/qr/version-selector.js` |
| Bit stream builder | `src/js/qr/bit-buffer.js`, `src/js/qr/data-encoder.js` |
| Format and version BCH | `src/js/qr/bch.js` |
| Error correction coder | `src/js/qr/reed-solomon.js` |
| Matrix constructor | `src/js/qr/matrix.js` |
| Mask evaluator | `src/js/qr/masking.js` |
| Symbol output | `src/js/qr/encoder.js` |
| Module painter | `src/js/render/painter.js` |
| Colour mapper | `src/js/render/painter.js` |
| Overlay compositor | `src/js/render/overlay.js` |
| Surface adapter | `src/js/render/surface.js` |
| Quiet zone and preview sizing | `src/js/render/surface.js` |
| End-to-end suite | `tests/e2e/browser.test.js` |
| Symbol unit suite | `tests/unit/qr-encoder.test.js`, `tests/unit/bch.test.js`, `tests/unit/reed-solomon.test.js` |
| Decode verifier | `tests/tools/decoder/decode_png.py`, `tests/helpers/decoder.js` |
| Dependency guard | `tests/unit/dependency-free.test.js` |
| Test fixture server | `tests/helpers/static-server.js` |
| User documentation | `README.md` |
| Developer documentation | `CONTRIBUTING.md` |
| Specification tables | `src/js/qr/tables.js` |

---

## 4. Specifications

| Item | Choice |
|---|---|
| Application language | JavaScript, ES2022 modules, browser only |
| Module system | Native ES modules, `type="module"` script tag |
| Build step | None. Files in `src/` are served as written |
| Stylesheet language | Plain CSS with custom properties |
| Markup | HTML5, no template engine |
| Runtime dependencies | None. No package manager, no CDN, no bundler |
| Naming convention | `kebab-case` for files and directories |
| Responsive breakpoint | 768 px. Panes stack below it and stand side by side at and above it |
| Identifier convention | `camelCase` variables and functions, `PascalCase` classes |
| Test runner | Node built-in `node:test`, run from `tests/` |
| Browser driver | Playwright library, pinned `1.63.0` |
| Test manifest | `tests/package.json`, isolated from `src/` |
| Browser engines in the matrix | Firefox desktop, Firefox at phone viewport, WebKit desktop, WebKit mobile |
| Chromium | Not part of the required matrix |
| Phone profiles | 390 by 844 viewport with `isMobile` and `hasTouch` on both engines |
| Matrix narrowing | `QGEN_MATRIX=webkit-mobile` limits a run to named entries |
| Decoder toolchain | Python managed by `uv`, pinned `opencv-python-headless==4.11.0.86`, `numpy` supplied by OpenCV |
| Fixture server | Node built-in `http` module, no dependency |
| Interface theme | One light theme. No dark mode, no theme switch, no `prefers-color-scheme` branch |
| Palette | Woods palette from BLUEPRINT.md section 11: white page, tinted panels, dark green action colour, brown drawing colour |
| Drawings | Inline SVG sprite in `src/index.html`, referenced by `use`. No icon font, no image file, no request |
| Version control | Conventional Commits, `docs(sync):` for documentation |
| CI/CD | GitHub Pages deploy only: `.github/workflows/deploy-pages.yml`. No test or build workflows |

### File size budget

`BLUEPRINT.md` requires one layer per file. `RULES.md` requires review at 200
lines and a split at 300 lines. Budgets in force:

| Area | Budget |
|---|---|
| `src/js/qr/*` | 60 to 200 lines each |
| `src/js/core/*` | 80 to 200 lines each |
| `src/js/ui/*` | 60 to 200 lines each |
| `src/js/render/*` | 60 to 180 lines each |
| `src/css/*` | 100 to 250 lines each |
| `src/index.html` | exempt as the page shell |
| `src/js/main.js` | exempt as the composition root |
| `src/js/qr/tables.js` | exempt, specification data tables |
| `tests/**` | exempt as test suites, kept under 300 lines by splitting files |

---

## 5. Entry Points

| Purpose | Exact path |
|---|---|
| Landing page | `src/index.html` |
| Application bootstrap | `src/js/main.js`, loaded by `src/index.html` as a module |
| Symbol engine entry | `src/js/qr/encoder.js`, exports `encode`, `capacityFor`, `symbolRows` |
| Fixture server | `tests/helpers/static-server.js`, started in-process by the end-to-end suite |
| Unit test command | `node --test "unit/**/*.test.js"`, run in `tests/` |
| End-to-end test command | `node --test "e2e/**/*.test.js"`, run in `tests/` |
| Decoder command line | `tests/tools/decoder/decode_png.py`, run as `uv run --project tools/decoder tools/decoder/decode_png.py <png-path>` from `tests/` |
| Sync verification | `scripts/verify_codebase_sync.sh`, run as `scripts/verify_codebase_sync.sh` |
| Version bump | `scripts/bump-version.sh`, run as `scripts/bump-version.sh [patch\|minor\|major]` |
| Changelog check | `scripts/validate-changelog.sh`, run as `scripts/validate-changelog.sh` |
| Pages deploy | `.github/workflows/deploy-pages.yml`, triggered by push to `main` or manual run |

### Import graph

`src/js/main.js` is the only module referenced by the page. It imports the core,
render, and UI modules. Core modules import the symbol engine. The symbol engine
imports nothing outside `src/js/qr/`. No module in `src/js/qr/` or `src/js/core/`
imports a UI module.

---

## 6. Language Rationale

- ES modules were chosen for explicit imports and no build step. The consequence
  is that `src/index.html` must be served over `http://`. Opening it directly
  from the file system fails module loading in both Firefox and WebKit. Local
  use therefore runs through the fixture server in `tests/helpers/static-server.js`,
  and `CONTRIBUTING.md` documents that command.
- No bundler means the browser resolves the import graph. Import order is
  declared in `src/js/main.js` instead of a script list in HTML.
- Tailwind utility classes from the proof of concept are replaced by semantic
  class names in `src/css/`. Colour values move to custom properties in
  `src/css/tokens.css` so the palette is defined once.
- `qrcode-generator` is removed. `src/js/qr/` implements encoding directly, so
  the specification tables in `src/js/qr/tables.js` are the only large data
  asset in the app. BCH helpers sit in `src/js/qr/bch.js` because `matrix.js`
  passed its line budget once format and version words were added.
- Validation rules live in `src/js/core/state-rules.js` so `state-store.js` keeps
  a single job: owning state and notifying subscribers.
- Canvas 2D is the raster surface. Module edges are rounded to whole pixels in
  `src/js/render/surface.js`, because fractional edges produce anti-aliased module
  borders that scanners reject. Rounded modules use a hand-written path helper
  rather than the canvas rounded-rectangle method, so behaviour does not depend
  on engine support differences between Firefox and WebKit.
- Clipboard export uses the browser clipboard image write API and treats
  unavailability as an expected failure with a message, not an exception path.
- State is a single object owned by `src/js/core/state-store.js`. UI modules call
  its commands and never assign to state fields, which keeps writes serialised
  in one module. Derived writes that must not re-trigger a render, such as the
  last valid export payload, go through a dedicated store method.
- The render pipeline runs one attempt at a time: `renderNow()` encodes and
  paints before it returns, so an older attempt cannot overtake a newer one. No
  ordering marker is carried while encoding and painting stay synchronous.
  `tests/unit/render-pipeline.test.js` pins the one-result-per-attempt order.
- Tests run on Node's built-in test runner. Playwright is used as a library, not
  as a test framework, because the matrix needs plain Firefox and WebKit
  contexts rather than Playwright Test projects, and the matrix is data-driven
  from `tests/helpers/browser-matrix.js`. Its version is pinned to `1.63.0` to
  match the browser builds already installed on this machine.
- Test dependencies live in `tests/package.json`. `src/` stays free of any
  manifest, which keeps the delivered artifact dependency-free.
- The zero-dependency guarantee is proven by a static scan in
  `tests/unit/dependency-free.test.js` rather than a network listener, because
  the app contains no request code at all to intercept.
- The decoder runs in a separate `uv` environment under `tests/tools/decoder/`
  with a lockfile. `pyzbar` is avoided because it needs a system library.
  OpenCV headless ships its own wheels and needs no host package.
- The fixture server uses Node's built-in `http` module so the test harness does
  not gain an extra dependency just to serve files.
- The 768 px breakpoint appears once, in `src/css/layout.css`. It used to be
  repeated in `src/css/states.css`, because plain CSS media queries cannot read a
  custom property. With the pane switcher removed, no state rule needs the value,
  so the copies and their drift risk are gone. `tests/e2e/responsive.test.js`
  still checks both sides of the boundary.
- Below the breakpoint the two panes stack in reading order and both stay
  visible, so the page carries no pane switcher at any width. The old switcher
  module, its two buttons, its interface state key, and its styles are deleted:
  one column of content is reachable by scrolling, and a control that hides half
  the page was the only way for the export controls to go missing.
- The header is one block that carries the page heading, the page drawing, and
  the description, with the same max width as the panes and the footer. The
  description is a plain block inside it, which is how the author's other pages
  read. An earlier version kept the paragraph as a sibling of the header and gave
  it a measured left margin, and the paragraph never lined up with the page.
- Type sizes hang off an 18 px root set on `html` in `src/css/base.css`, with the
  rem values in `tokens.css`. A root size, not a body size, is what anchors the
  ramp, so a page heading at 1.5rem, a panel heading at 1.25rem, and a group
  heading at 1rem differ by a visible step. Notes carry their role by colour
  rather than by shrinking, which is how the author's other pages read.
- The preview panel has no height cap and no inner scrollbar. A capped sticky
  panel scrolled its own content and hid the export controls behind the scroll.
  The drawn code is sized `min(100%, 512px, max(200px, calc(100vh - 450px)))` in
  `src/css/states.css` instead, so the panel's heading, code, symbol note, and
  export controls fit the window. A short window draws a smaller code.
- The interface follows one light woods theme. A dark variant was rejected for
  the author's tools, so no `prefers-color-scheme` branch exists: a dark surface
  would flip the contrast figures recorded in BLUEPRINT.md section 11.
- Every drawing is declared once as a `<symbol>` in the sprite at the top of
  `src/index.html` and pulled in with a same-document `use` reference. Duplicating
  the path data in the fixed markup and in the dynamic form would break the
  single-source rule, and building drawings with `innerHTML` from a JavaScript
  string would put markup behind a parser call. The sprite is sized to zero and
  clipped rather than `hidden`, because a `display: none` root can stop the
  reference from painting.
- Each referencing `svg` carries the same `0 0 24 24` view box as the symbols.
  Without it Firefox and WebKit scale the referenced drawing to its own size, so
  the header drawing overflowed its 40 px element and was cropped.
- `src/js/ui/icons.js` is the presentation-side catalogue: it maps the field keys
  the schema registry declares to drawing ids. The registry stays free of
  presentation, and `tests/unit/icons.test.js` compares the catalogue with the
  ids declared in the sprite, in both directions.
- Panel drawings, card depth, and hover colour live in `src/css/decor.css`,
  loaded last, following the same split as the author's other tools. Nothing in
  that file carries information, and `tests/e2e/identity.test.js` aborts the
  request for it and checks that the page is still complete.
- Cards carry no outer drop shadow. Depth comes from a one-pixel inner top
  highlight and inner shading inside control wells, both tokenised in
  `src/css/tokens.css`, so a forced-colours request can drop the paint without
  touching structure.
- A text input has a preferred width of 20 characters, which pushed the single
  column past a 320 px phone once the panes became grid items. `.layout > .panel`
  therefore sets `min-width: 0`, which lets the pane take the available width and
  the input shrink with it.
- A switch is drawn 26 px across inside a 44 px row that the label fills. The
  earlier 44 px control read as a button, and shrinking the row instead would
  break the touch target floor.
- Four controls sit directly under a group heading that already names them: the
  content type choice, the shape choice, the centre image kind, and the export
  size. Their visible label is left out and the words move to the control's
  `aria-label`, so a screen reader still names the control while the page stops
  printing the same phrase twice. `tests/e2e/identity.test.js` checks both
  halves: the four accessible names, and that no control is left with neither a
  visible label nor an accessible name.
- The colour wells sit in one grid with equal columns,
  `repeat(auto-fit, minmax(140px, 1fr))`. As a flex row with a 140 px basis, the
  third well — the corner colour, which appears when the corners stop reusing the
  foreground colour — was pushed to a second row and stretched across the whole
  width, so it read as a different kind of control.
- The desktop column widths are tokens in `src/css/tokens.css`,
  `--settings-column` and `--preview-column`, and `--page-max-width` is their sum
  plus the grid gap. The grid, the header, and the footer all read those tokens,
  so they cannot drift to different widths. The description is a plain block
  inside the header: it sets no width, no margin, and no wrapping hint, so it
  takes the header's full width and reads left to right across the page. Three
  earlier arrangements read wrong: a `65ch` measure left the paragraph ending in
  the gap between the panes, a measure matched to the settings column kept the
  text over one column instead of across the page, and a paragraph kept as a
  sibling of the header had to be pushed with a calculated left margin that could
  drift away from the panes.
- `README.md` carries what the tool does and how to use it; `CONTRIBUTING.md`
  carries setup, test commands, the `scripts/` reference, the environment variables
  the test tooling reads, the deploy steps, and the contribution order. The split is
  a project rule: a reader who wants to use the page should not meet a build command,
  and a reader who wants to run the suites should not have to scroll past the privacy
  notes. `BLUEPRINT.md`, `CODEBASE.md`, and `CHANGELOG.md` keep their own roles.

---

## 7. Test Matrix Mapping

| Blueprint verification requirement | Test file |
|---|---|
| Published BCH worked examples | `tests/unit/bch.test.js` |
| Encoder stage behaviour | `tests/unit/qr-encoder.test.js`, `tests/unit/reed-solomon.test.js` |
| Independent decode round-trip at dot size 1.0 | `tests/e2e/decode-round-trip.test.js` |
| Overlay coverage | `tests/e2e/browser.test.js`, `tests/e2e/decode-round-trip.test.js` |
| Content type coverage | `tests/e2e/decode-round-trip.test.js`, `tests/unit/schema-registry.test.js` |
| Default-state guarantee | `tests/e2e/browser.test.js` |
| Error boundaries | `tests/e2e/browser.test.js`, `tests/unit/qr-encoder.test.js`, `tests/unit/state-store.test.js` |
| Capacity limit shown | `tests/unit/render-pipeline.test.js`, `tests/e2e/browser.test.js` |
| One render attempt at a time | `tests/unit/render-pipeline.test.js` |
| Interaction coverage | `tests/e2e/browser.test.js`, `tests/unit/export-service.test.js` |
| Page identity: heading, description, and footer links | `tests/e2e/identity.test.js` |
| Control names, visible label or accessible name | `tests/e2e/identity.test.js` |
| Decoration carries no information | `tests/e2e/identity.test.js` |
| Drawing registry consistency | `tests/unit/icons.test.js` |
| Zero dependency proof | `tests/unit/dependency-free.test.js` |
| Browser and viewport matrix | `tests/helpers/browser-matrix.js` |
| Stacked panes below 768 px, no pane switcher, full-width intro band, no sideways scroll at 320 px | `tests/e2e/responsive.test.js` |

---

## 8. Ignored Paths

Declared in `.gitignore`:

```
tmp
node_modules/
test-results/
playwright-report/
.playwright-cli/
tests/artifacts/
.venv/
__pycache__/
*.pyc
.env
.qa-error.log
todo.txt
done.txt
```
