# QGen — System Blueprint

Version: 0.1 (specification draft)
Scope: single-page web application that generates QR code images locally in a
browser.

This document is language-agnostic. It defines goals, components, data flow,
state, contracts, and error boundaries. Concrete files, languages, frameworks,
and dependency choices are recorded in `CODEBASE.md`.

---

## 1. System Goals

1. Generate a scannable QR code image from structured user input.
2. Deliver the whole app as static page assets with **zero third-party runtime
   dependencies**: no CDN, no remote API, no package fetched at run time, no
   network request while the app runs.
3. Run from the local file system or from static hosting, with no build step
   required to produce the delivered artifact.
4. Support Firefox and WebKit, desktop and mobile viewports.
5. Replace a working proof of concept with a production build: same features,
   cleaner internals, accessible interface, clear errors.
6. Keep v0.1 stateless. Nothing persists between visits.
7. Follow one visual language across the author's tools: a white page, tinted
   cards with no drop shadow, small uppercase panel headings, inline outline
   icons, and one faint drawing in the corner of each panel.

### Product identity

- Name: **QGen**.
- Footer text: created by: Arnulf Heimsbakk. Links: blog `https://sanntid.org`,
  source `https://github.com/aheimsbakk/qgen`.

### Non-goals for v0.1

- Reading or scanning QR codes.
- Persistence, accounts, or sharing.
- Export formats other than PNG.
- QR Micro, QR Model 1, or splitting content across several symbols.
- Languages other than English.
- Batch generation or print layout.
- A dark theme or a theme switch for the interface itself. The page ships one
  light theme. The colour controls set the colours of the generated image, not
  of the page.

---

## 2. Component Hierarchy

Each component belongs to exactly one layer. No component mixes layers.

### 2.1 Presentation layer

| Component | Responsibility |
|---|---|
| App shell | Page structure, header, and the two-pane layout that stacks on a phone. |
| Content panel | Renders the dynamic field form for the selected content type. |
| Style panel | Module shape, module size, foreground, background, and corner colours, and whether the corners reuse the foreground colour. |
| Overlay panel | Overlay kind, overlay content input, overlay colours, overlay size. |
| Preview panel | Image surface plus empty, invalid, and error states. |
| Export bar | Export size control, save action, copy action. Sits under the image inside the preview pane, because export acts on the previewed code. |
| Page header | Product name, page drawing beside it, and the short description under the title. |
| Site footer | Author line, blog link, and source link, below the whole layout. |
| Feedback surface | Toast area. |
| Field error surface | Inline error text bound to each field. |
| Capacity meter | Payload length for the current form, and the largest payload one code holds at the level in use. |
| Decoration surface | Faint corner drawing on each panel, card depth, and colour changes on hover and selection. Carries no information: removing it leaves every control, label, and message intact. |

### 2.2 Input layer

| Component | Responsibility |
|---|---|
| Control bindings | Translate control events into state commands. No rules. |

### 2.3 Business logic layer

| Component | Responsibility |
|---|---|
| State store | Sole owner of application state. Validates every write. Notifies subscribers. |
| Schema registry | Declares content types: field specs, defaults, validation rules, payload builders. |
| Render pipeline | Ordered pipeline: validate, build payload, encode, style, rasterise. Debounced. |
| Export service | Produces the final image at the requested size and hands it to file or clipboard. |

### 2.4 QR symbol engine (pure computation, no user interface, no I/O)

| Stage | Responsibility |
|---|---|
| Mode selector | Choose numeric, alphanumeric, or byte encoding per content analysis. |
| Version selector | Pick the smallest symbol version that fits the data at the required error level. |
| Bit stream builder | Assemble mode indicators, character counts, data, terminator, padding. |
| Error correction coder | Split data into blocks and compute error correction codewords. |
| Matrix constructor | Place finder patterns, separators, timing patterns, alignment patterns, format and version information, and data bits. |
| Mask evaluator | Build all eight mask candidates, score them with the standard penalty rules, select the lowest penalty. |
| Symbol output | Expose the module grid, size, version, error level, and mask index. |

### 2.5 Rendering layer

| Component | Responsibility |
|---|---|
| Module painter | Draw dark modules in the selected shape, with finder patterns treated separately. |
| Colour mapper | Map foreground, background, and eye colours onto the surface. |
| Overlay compositor | Draw the backing plate, emoji text, or uploaded image at the centre. |
| Surface adapter | Produce the preview surface and an offscreen surface for export. |

### 2.6 Verification tooling (outside the delivered artifact)

| Component | Responsibility |
|---|---|
| End-to-end suite | Drive a real browser through user journeys. |
| Symbol unit suite | Verify encoder output against reference vectors. |
| Decode verifier | Read exported PNG files with an independent decoder and compare the payload. |
| Dependency guard | Fail the run if the page issues any network request. |
| Test fixture server | Serve `src/` over HTTP for the browser tests. |

---

## 3. Data Flow

### 3.1 Main pipeline

1. A control event produces a state command.
2. The state store validates the command, clamps values, and stores it.
3. The store notifies subscribers.
4. The subscriber updates visible controls and schedules a debounced render.
5. The render pipeline validates the current field values.
6. On validation failure the pipeline stops and reports per-field errors.
7. On success the pipeline builds the payload string.
8. The symbol engine encodes the payload into a module grid.
9. The rendering layer paints the grid with the current style.
10. The pipeline stores the payload as the last valid result.
11. Export re-encodes the last valid payload at the requested pixel size.

Every attempt also reports the capacity meter: the payload length and the
largest payload one code holds at the level in use.

### 3.2 Ordering guarantee

One render attempt runs at a time. An attempt finishes validation, encoding,
and painting before the next attempt starts, so no attempt can be overtaken by
a newer one and a stale result can never replace a newer result. The pipeline
reports exactly one result per attempt, in attempt order.

### 3.3 Debounce rule

Field and style changes restart a short timer, then run one render. Export
actions bypass the timer and render immediately.

---

## 4. State Management

### 4.1 Ownership

One module owns application state. Every write passes through its commands.
Other components read through its interface and never mutate state directly.

### 4.2 State tree

```
app_state
  schema_type            enum: url | text | wifi | contact | email | phone | sms | geo
  fields                 map<string, string | boolean>      per content type
  style
    module_shape         enum: square | rounded | dots | v_bars | h_bars
    dot_scale            number 0.10 .. 1.00, step 0.10     default 1.00
    color_fg             hex color                          default #000000
    color_bg             hex color                          default #FFFFFF
    color_eye            hex color                          default #000000
    inherit_fg           boolean                            default true
    overlay
      kind               enum: none | emoji | image        default none
      content            string | image handle | null      default null;
                         switching to emoji fills a smiley example
      color_bg           hex color                          default #FFFFFF
      color_fg           hex color                          default #000000
      transparent_bg     boolean                            default false
      size_ratio         number 0.10 .. 0.35, step 0.01     default 0.20
  export
    pixel_size           integer 256 .. 2048                default 1024
    last_valid_payload   string | null                      default null
  ui
    preview_status       enum: ready | empty | invalid | error
```

### 4.3 Validation rules on writes

- Numbers outside range are clamped to the nearest bound.
- Colour values must be six-digit hexadecimal. Reject anything else and report it.
- Enum values must exist in the declared set. Reject anything else and report it.
- Overlay content is cleared when the overlay kind changes. Switching to the
  emoji kind instead fills a smiley example, so the user sees a working symbol
  they can edit.
- Eye colour is ignored while inherit foreground colour is true.

### 4.4 Persistence

None. No cookies, no local storage, no session storage, no IndexedDB, no service
worker, no analytics, no remote logging. Uploaded overlay images stay in memory
for the current page session and are never transmitted.

---

## 5. Content Types and Payload Contracts

The schema registry holds exactly these eight content types. Payload text is
built by the registry and passed unchanged to the symbol engine.

| id | Label | Fields (required marked *) | Payload format |
|---|---|---|---|
| url | Website (URL) | url* | The value as typed. |
| text | Plain Text | text* | The value as typed. |
| wifi | Wi-Fi Network | ssid*, password, auth* (WPA/WEP/nopass), hidden | `WIFI:T:<auth>;S:<ssid>;[P:<password>;][H:true;];` |
| contact | Contact (vCard) | fn, tel, email, org (at least one of fn/tel/email) | vCard 3.0 lines: `BEGIN:VCARD`, `VERSION:3.0`, present fields, `END:VCARD` |
| email | Email | addr*, sub, body | `mailto:<addr>[?subject=…&body=…]`, parameter values percent-encoded |
| phone | Phone Number | tel* | `tel:<tel>` |
| sms | SMS | tel*, msg | `SMSTO:<tel>:<msg>` |
| geo | Geo Location | lat*, lon* | `geo:<lat>,<lon>` |

### 5.1 Field validation rules

| Rule | Behaviour |
|---|---|
| Required field empty | Field error, preview marked invalid. |
| Contact with no name, phone, or email | Error on the name field. |
| Latitude outside −90..90 | Field error. |
| Longitude outside −180..180 | Field error. |
| Wi-Fi password with `nopass` | Password omitted from the payload. |
| Wi-Fi escaping | `\`, `;`, `,`, `"`, `:` are backslash-escaped in SSID and password. |

### 5.2 Defaults rule (always a valid code)

Every content type ships default values for all its required fields. The app
starts with a valid, scannable code. Switching content type immediately fills
that type's defaults, so the preview never goes blank because of a switch. The
empty preview state is only reachable when a user clears a required field.

---

## 6. QR Symbol Contract

### 6.1 Standard and coverage

- QR Code Model 2, following ISO/IEC 18001:2015.
- Versions 1 through 40, auto-selected.
- Error correction levels L, M, Q, H.
- Encoding modes: numeric, alphanumeric, byte. The engine selects the mode that
  produces the fewest bits. Byte mode carries UTF-8 text.
- All eight masks evaluated with the four standard penalty rules.
- Quiet zone of 4 light modules on all four sides.

### 6.2 Error level policy

- No overlay: level M.
- Overlay active: level H, because the overlay removes modules the code needs to
  recover from.
- The app reports the level it used.

### 6.3 Capacity limit

The standard fixes the maximum. A single version 40 symbol carries at most:

| Mode | Maximum payload at level L | Maximum payload at level H |
|---|---|---|
| Numeric | 7089 characters | 3057 characters |
| Alphanumeric | 4296 characters | 1852 characters |
| Byte (UTF-8) | 2953 bytes | 1273 bytes |

The limit cannot be extended inside one QR code. Larger content requires either
a lower error correction level, several separate codes, or a different symbology.
Multi-code output is out of scope for v0.1.

The capacity meter shows the current payload length and the effective limit for
the level in use. It updates on every attempt, including an attempt whose
payload is too large. The pipeline refuses to encode when the payload exceeds
the limit and names the limit in the message.

---

## 7. Rendering and Style Contract

- Preview renders at a fixed resolution for speed. Export renders at the size the
  user requested.
- Shape rules:
  - square: full module.
  - rounded: module with rounded corners, smaller radius on finder patterns.
  - dots: circle scaled by dot size.
  - vertical bars: full height, width scaled by dot size.
  - horizontal bars: full width, height scaled by dot size.
- Finder patterns are always drawn as recognizable 7×7 blocks. Bars never break
  them apart. Rounded and dot shapes keep them readable.
- Eye colour applies only to finder patterns and only when inherit foreground is
  off.
- Overlay rules:
  - Size is a ratio of the full image side.
  - Backing plate adds a small padding and rounded corners unless transparent.
  - Emoji or text uses the overlay text colour.
  - Uploaded images keep their aspect ratio inside the overlay box.
  - Text colour control is hidden for image overlays.
- Dot size control appears only for dots, vertical bars, and horizontal bars.

---

## 8. Export Contract

- Format: PNG only.
- Two outputs: save to a file, or copy the image to the system clipboard.
- File name pattern: `<content-type>-qr.png`.
- Export size range 256 to 2048 pixels, clamped.
- Export uses the last valid payload, so an invalid edit in the form does not
  change what the user exports.
- Clipboard failure must produce a message that names the cause and the next step.

---

## 9. Error Boundaries

Every failure names the thing that failed, the reason, and the next action.
No silent failure. No empty catch.

| Failure | User-visible result |
|---|---|
| Required field missing | Inline error on that field, preview dimmed, last valid image kept. |
| Out-of-range number | Inline error on that field. |
| Payload over capacity | Preview error state with the limit for the current error level, and the capacity meter marked as over its limit. |
| Uploaded image cannot be read | Error toast, overlay unchanged. |
| Clipboard unavailable or denied | Error toast naming the cause. |
| No valid payload to export | Error toast telling the user to fill the fields first. |
| Encoding failure | Preview error state, previous valid image kept for export. |

The app must never crash into a broken page. A fault in one stage stops that
stage and reports it.

---

## 10. Accessibility Contract

- Every control reachable and operable by keyboard.
- Visible focus indicator on every interactive control.
- Every control carries a name. Where a group heading already names the one
  control under it, the visible label is left out and the heading's words become
  the control's accessible name. Error text is programmatically linked to its
  field.
- Toast messages are announced to assistive technology.
- Heading order: one page heading, then one heading for each panel, then one
  heading for each group inside the settings panel.
- Icons and panel drawings are decorative: hidden from assistive technology,
  never the only carrier of a meaning, and the page reads complete with all of
  them removed.
- Touch targets at least 44 by 44 pixels, and text inputs at least 48 pixels
  tall.
- Respect the user's reduced-motion preference and skip animations.
- Body text keeps at least 7:1 contrast against the surface it sits on.
- A forced-colours request keeps text, borders, and the focus ring, and drops
  the decorative paint.

---

## 11. Visual design

One light theme, following the visual language used across the author's other
tools. A white page, tinted panel cards, and two earth colours: dark green for
the active choice and the main action, brown for drawings and headings. Token
values are the single source of truth, held in one place, and no rule elsewhere
repeats a colour value.

| Token role | Value | Use |
|---|---|---|
| Page background | #FFFFFF | Whole page, control wells |
| Panel surface | #F6F4EE | Cards |
| Hover surface | #EDE8DE | Hovered control |
| Border | #D6CDBB | Card and control outlines |
| Strong border | #9C8C72 | Hovered control outline (3.0:1 on the panel surface) |
| Primary text | #1B211A | Labels and body text (16.4:1 on the page, 14.9:1 on a panel) |
| Secondary text | #45523E | Units, hints, capacity line, symbol note (7.6:1 on a panel) |
| Accent green | #2C5A38 | Filled button, links, icons (8.0:1 on the page) |
| Accent green, pressed | #22472B | Hover and active state of a filled control |
| Green wash | #E5EEE2 | Background of a success toast |
| Accent brown | #6B4828 | Panel and group heading drawings (7.4:1 on a panel) |
| Error | #98231A | Error text and outlines (8.1:1 on the page, 7.1:1 on the wash) |
| Error wash | #FBEDEA | Background of an invalid field and of the preview error state |
| Panel highlight | #FCFBF7 | 1 pixel inner top highlight on a card |
| Focus ring | #1B211A | 3 pixel outline with a 2 pixel offset |

Rules:

1. System font stack. No font file, stylesheet, or script from another origin.
   The page icon is the same drawing as the header drawing, carried inline in
   the page head: no extra file and no extra request.
2. Text sizes hang off one root of 18 pixels, so a step in the ramp is a step
   and not a nudge: page heading 1.5rem, panel heading 1.25rem, group heading and
   every control name 1rem, a mark beside a name 0.94rem. Each heading level is at
   least 15 percent larger than the level below it. Notes carry their role by
   colour, not by shrinking. Digits in the capacity line and the symbol note use
   fixed-width figures, so the text does not shift while it updates.
3. Every icon is an inline outline drawing: two-pixel stroke, rounded ends, no
   fill, coloured by the text beside it. Icons sit in front of field labels and
   in front of panel and group headings, and the drawing beside a heading is sized
   with that heading level, so the step reads in the drawing as well as in the
   letters. They are decorative only. A control whose name would repeat its group
   heading is drawn without a label and without an icon of its own, so the
   heading's drawing stands for the group.
4. The error icon keeps the error colour, so it matches its own message. It is
   the one icon whose colour marks a state, and that state is also written in
   text.
5. Cards use a 1 pixel border and no outer drop shadow, which keeps card edges
   legible for low-vision readers. Depth comes from a 1 pixel inner top
   highlight on a card and inner shading inside a control well.
6. Each panel carries one oversized faint corner drawing of that panel's
   subject, anchored bottom-right, cropped by the panel edge, and drawn at 12
   percent opacity or less. Text over the darkest drawing pixel still keeps 7:1.
   Drawings are inline image references, so they add no files and no requests.
7. Both accents clear 7:1 against both surfaces, so either may carry text at
   any size. Colour never carries a state on its own: a state also changes text.
8. Motion is limited to colour changes of 140 milliseconds or less on hover,
   focus, and selection. Nothing animates position or size. A reduced-motion
   preference removes it.
9. A forced-colours request removes the corner drawings, the inner highlight,
   and the inner shading, leaving text, borders, and focus rings.
10. Colour values may be retuned later without touching structure.
11. A control name says what the control sets, not how it is set: "Foreground"
    beside a colour well, "Corners" beside another, "Export size" as a group
    heading over a size choice. Names hold one line in the settings column.

## 12. Responsive Contract

- At or above 768 pixels: settings pane and preview pane side by side.
- Below 768 pixels: the two panes stack in reading order, settings first and the
  preview with its export controls below. Nothing is hidden, so the page carries no
  pane switcher at any width.
  Preview & Export.
- Layout stays usable at small phone widths and at large desktop widths.
- The header spans the full width above the panes at every width, and the footer
  sits below the whole layout at every width.
- The header block, the panes, and the footer share one max width, so their left
  and right edges fall on the same lines at every viewport.
- The page heading and the page drawing share one row inside the header block.
  The description is a block under that row and takes the header's own width, so
  it runs left to right across the page at every viewport instead of holding to a
  measured column.
- Footer links stack below 768 pixels and share one row from there. Each link is
  a block at least 44 pixels tall, so it clears the touch target floor.
- The page reflows without horizontal scrolling at 320, 390, 768, and 1440
  pixels.

---

## 13. External Interfaces

- Runtime services: none. The app makes no network request.
- Authentication: none.
- Environment configuration for the delivered app: none.
- Hardware: none required. Camera and network access are not used.
- File system: read-only access to the page assets. Download writes one PNG
  through the browser's normal download path.
- Clipboard: browser clipboard image write, optional and failure-tolerant.

---

## 14. Verification Architecture

Test tooling lives outside the delivered app and is never shipped to users.
Concrete tools are recorded in `CODEBASE.md`.

### 14.1 Requirements

1. **Symbol correctness.** Encoder output is compared with published reference
   vectors and with expected module grids for known payloads.
2. **Independent decode round-trip.** Exported PNG files are decoded by a tool
   that shares no code with the app. The decoded payload must equal the payload
   the app intended.
3. **Shape coverage.** Decode round-trip runs for all five shapes at dot size
   1.0. Other dot sizes are checked for correct drawing only, not for decoding.
4. **Overlay coverage.** Decode round-trip runs with no overlay and with
   overlays at the smallest, default, and largest size.
5. **Content coverage.** All eight content types, including escaped Wi-Fi values
   and long payloads that force large versions.
6. **Default-state guarantee.** On load and after every content-type switch the
   page shows a valid, decodable code with no user action.
7. **Error boundaries.** Missing required fields, out-of-range coordinates, and
   oversized payloads each produce the specified message and preview state.
8. **Interaction coverage.** Export size clamping, save, and copy.
   and copy.
9. **Page identity.** The header block shows the page heading with its drawing in
   one row and the description as a block under it, and the footer carries the author
   line plus a working blog link and source link.
   and the footer carries the author line plus a working blog link and source
   link.
10. **Decoration carries no information.** With the decoration sheet withheld,
    every heading, label, control, and message stays present, visible, and
    reachable.
11. **Icon registry consistency.** Every content type and every field key names
    a drawing the page provides, and every drawing the page provides is used.
12. **Zero dependency proof.** A test run records every network request the page
    makes. Any request to an outside host fails the suite.
13. **Browser matrix.** Firefox desktop, Firefox at a phone viewport size,
    WebKit desktop, WebKit at a phone viewport size. Chromium is not part of the
    required matrix.
14. **Control names.** Every control carries a name, either a visible label or
    the accessible name taken from the heading above it. A control with neither
    fails the suite.
15. **Heading hierarchy.** The page heading, the panel headings, and the group
    headings each measure larger than the level below, checked in the browser.
16. **Stacked panes.** Below 768 pixels both panes stay visible, the preview pane
    sits below the settings pane, and no pane switcher exists on the page.

### 14.2 Isolation rules

- Test dependencies stay in their own isolated environment.
- The app folder contains no test-only file.
- Test output artifacts are excluded from version control.
- The decoder tool must not import or link to app code.

---

## 15. Traceability

| Capability | Owning component |
|---|---|
| Eight content types | Schema registry |
| Live preview | Render pipeline + rendering layer |
| Shape and colour styling | Rendering layer |
| Center overlay | Overlay compositor + error level policy |
| Save PNG and copy | Export service |
| Always valid defaults | Schema registry defaults + state store |
| Clear errors | Error boundaries + feedback surface |
| Capacity limit shown | Render pipeline + capacity meter |
| Mobile and desktop layout | App shell |
| Page name, description, and links | Page header + site footer |
| Colour, icons, and panel drawings | Presentation layer + decoration surface |
| Accessibility | Presentation layer |
| Encoder correctness | QR symbol engine + verification tooling |
