/**
 * Presentation icon catalogue.
 *
 * The drawings themselves are declared once in the sprite inside
 * `src/index.html` and pulled in by a same-document reference, so no drawing is
 * duplicated and the page fetches nothing. This module maps the field keys the
 * schema registry declares to those drawing ids and builds the inline drawing
 * element the dynamic form needs.
 *
 * Names here are the only link between business rules and drawings: the schema
 * registry stays free of presentation, and this module holds no rule of its own.
 * `tests/unit/icons.test.js` fails the build if the catalogue and the page
 * sprite drift apart.
 */

const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';

/**
 * Field key to drawing id. A key is shared by several content types, so a phone
 * number carries the same drawing in a contact card and in the SMS form.
 */
export const FIELD_ICON_IDS = {
  url: 'icon-globe',
  text: 'icon-text',
  ssid: 'icon-wifi',
  password: 'icon-lock',
  auth: 'icon-shield',
  hidden: 'icon-eye-off',
  fn: 'icon-person',
  tel: 'icon-phone',
  email: 'icon-envelope',
  org: 'icon-building',
  addr: 'icon-envelope',
  sub: 'icon-tag',
  body: 'icon-note',
  msg: 'icon-chat',
  lat: 'icon-pin',
  lon: 'icon-pin'
};

/** Drawing that marks an inline validation message. */
export const ERROR_ICON_ID = 'icon-alert';

/**
 * Drawing id for a field key, or null when the key has none. A missing drawing
 * is not an error: the label still reads without it.
 * @param {string} key
 * @returns {string|null}
 */
export function iconIdForField(key) {
  return FIELD_ICON_IDS[key] ?? null;
}

/**
 * Build one inline drawing element, decorative by construction.
 *
 * The element carries no accessible name, so assistive technology skips it and
 * the adjacent text carries the meaning (BLUEPRINT.md section 10).
 * @param {string} drawingId Symbol id in the page sprite, without the leading hash.
 * @param {string} className Context class that sets size and colour.
 * @returns {SVGElement|null} Null when no drawing id is given.
 */
export function createIcon(drawingId, className = 'icon label-icon') {
  if (!drawingId) return null;

  const svg = document.createElementNS(SVG_NAMESPACE, 'svg');
  svg.setAttribute('class', className);
  // The same view box as the symbols, so the drawing scales into the element
  // box rather than painting past its edge.
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');

  const reference = document.createElementNS(SVG_NAMESPACE, 'use');
  reference.setAttribute('href', `#${drawingId}`);
  svg.append(reference);

  return svg;
}
