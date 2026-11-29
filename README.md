# QGen

QGen makes QR code images in your browser. The page loads nothing from outside
itself and sends nothing anywhere.

Use it here: <https://sanntid.org/qgen/>. Free, no account, nothing to install.

## What you can do

- Make codes for website links, plain text, Wi-Fi networks, contact cards,
  email messages, phone numbers, text messages, and map locations.
- Choose the look: five module shapes, your own foreground and background
  colours, and an emoji or your own image in the centre.
- Save a PNG file or copy the image at 256, 512, 1024, or 2048 pixels.
- Use it on a phone or a computer. On a phone the fields come first and the
  preview with the save buttons sits below them.

## Start in three steps

1. Open <https://sanntid.org/qgen/>. A working example code appears.
2. Pick a content type and fill in the fields. The picture follows what you
   type.
3. Pick the export size and press **Save PNG** or **Copy image**. The file is
   named after the content type, for example `url-qr.png`.

## How it behaves

- Every content type starts with an example, so you see a real, scannable
  code before you type. Switching type keeps an example ready.
- A line under the fields counts your characters and shows the most one QR
  code can hold. If you pass the limit, the page says so instead of failing.
- The centre image field starts with a smiley so you can see what it does.
  Replace or remove it freely.
- Adding a centre image switches the code to its toughest error-correction
  level, so it stays scannable under the picture.
- Save and copy use the last complete code. An unfinished edit cannot change
  the file you export.

## Your privacy

- The page makes no network requests while you use it.
- No cookies, no accounts, no storage, no analytics.
- An image you upload for the centre stays in memory and is never sent.

## The limit of one QR code

A single QR code holds at most 2953 bytes of text, or 1273 bytes with a centre
image. Longer content needs a lower error-correction level, several codes, or
a different kind of code. The page names the limit when you pass it.

---

# For developers

The app is plain HTML, CSS, and JavaScript: no build step, no dependencies.
Design: `BLUEPRINT.md`. File map: `CODEBASE.md`. Version: `VERSION`.

## What exists now

- `src/` — the delivered application: HTML, CSS, and dependency-free JavaScript.
- `tests/` — unit tests, browser tests, and an independent QR decode tool.
- `scripts/` — version, changelog, and codebase-sync tooling.
- `.github/workflows/` — the GitHub Pages deploy workflow.
- `docs/memory/` — recorded decisions for this project.
- `tmp/` — the original proof of concept, kept for reference and ignored by
  Git. Do not edit it.

## Run the application

The page uses ES modules, so it must be served over `http://`. Opening
`src/index.html` straight from disk fails in Firefox and WebKit.

```bash
node tests/helpers/static-server.js     # http://127.0.0.1:8080/
QGEN_PORT=9000 node tests/helpers/static-server.js
```

Open the printed address in Firefox or WebKit.

## Run the tests

All test commands run from `tests/`.

```bash
cd tests
npm install                             # installs the pinned Playwright library
npm run unit                            # Node test runner, no browser needed
```

Browser tests need browser builds. If they are not already installed:

```bash
npx playwright install firefox webkit
```

If the browsers live in a shared cache instead of the default location, point at
it:

```bash
PLAYWRIGHT_BROWSERS_PATH=/home/opencode/.cache/ms-playwright npm run e2e
```

`npm run e2e` runs the browser scenario suite, the decode round-trip suite, the
page identity suite, and the responsive breakpoint suite. To run them separately:

```bash
node --test "e2e/browser.test.js"
node --test "e2e/decode-round-trip.test.js"
node --test "e2e/identity.test.js"
node --test "e2e/responsive.test.js"
```

Run a single browser entry while debugging:

```bash
QGEN_MATRIX=webkit-mobile node --test "e2e/browser.test.js"
```

### Decode round-trip tool

The round-trip test renders QR symbols and decodes them with OpenCV, so the
symbol encoder is never graded against itself. The tool lives in its own `uv`
environment:

```bash
cd tests
uv sync --project tools/decoder
uv run --project tools/decoder tools/decoder/decode_png.py artifacts/browser-firefox-desktop-default.png
```

`uv.lock` holds the pinned versions. Generated dumps and PNGs land in
`tests/artifacts/`, which Git ignores.

## Deploy to GitHub Pages

`.github/workflows/deploy-pages.yml` publishes `src/` as-is. The app has no
build step, so the workflow uploads the folder and deploys it in one job.

One-time setup in the repository: open **Settings → Pages**, set **Source** to
**GitHub Actions**. Then every push to `main` publishes the site, and you can
also run the workflow by hand from the Actions tab.

Live site: <https://sanntid.org/qgen/>, a custom domain in front of the Pages
site.

The workflow does not run the test suites. Run them locally before pushing.

## Scripts

### scripts/bump-version.sh

Raises the version stored in `VERSION`.

Arguments: `patch`, `minor`, or `major`.

```bash
scripts/bump-version.sh minor   # 0.1.0 -> 0.2.0
scripts/bump-version.sh patch   # 0.1.0 -> 0.1.1
```

The script fails if `VERSION` is missing or does not hold `MAJOR.MINOR.PATCH`.

### scripts/validate-changelog.sh

Checks `CHANGELOG.md` against `VERSION`. It requires a `# Changelog` heading, a
section for the current version, and the `why`, `model`, and `tags` bullets in
that section.

```bash
scripts/validate-changelog.sh
```

Exit code 0 means the changelog is valid. Any other code means a check failed.

### scripts/verify_codebase_sync.sh

Checks that every `.github/`, `src/`, `tests/`, `scripts/`, or `docs/` path
named in `CODEBASE.md` exists on disk. Run it after any change that moves files.

```bash
scripts/verify_codebase_sync.sh
```

Exit code 0 lists the number of verified paths. Any other code lists the missing
paths.

## Configuration

The delivered app reads no environment variables and makes no network request.

Test tooling reads these, all optional:

| Variable | Effect |
|---|---|
| `PLAYWRIGHT_BROWSERS_PATH` | Where Playwright looks for browser builds |
| `QGEN_MATRIX` | Comma-separated browser entries to run, for example `webkit-mobile` |
| `QGEN_PORT` | Port for `tests/helpers/static-server.js` when run directly |

No secrets are used anywhere in this project. Test fixtures use obviously fake
values.

## Contributing

Follow the order in `AGENTS.md`: architecture, implementation, testing,
synchronization, then wrap-up. Commits use Conventional Commits. Report
problems through the repository issue tracker.
