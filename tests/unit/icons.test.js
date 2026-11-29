import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { SCHEMAS } from '../../src/js/core/schema-registry.js';
import { ERROR_ICON_ID, FIELD_ICON_IDS } from '../../src/js/ui/icons.js';

/**
 * Icon registry guard.
 *
 * The drawings are declared in the sprite inside src/index.html, and
 * src/js/ui/icons.js names them. Nothing checks the two against each other at
 * run time, so this test reads both files and fails on any drift
 * (BLUEPRINT.md section 14 requirement 11).
 */

const MARKUP = readFileSync(new URL('../../src/index.html', import.meta.url), 'utf8');

/** Every drawing id the page declares. */
function declaredDrawings() {
  return new Set([...MARKUP.matchAll(/<symbol id="(icon-[\w-]+)"/g)].map((match) => match[1]));
}

/** Every drawing id the shipped code asks for, in markup or in the catalogue. */
function usedDrawings() {
  const used = new Set();
  for (const match of MARKUP.matchAll(/href="#(icon-[\w-]+)"/g)) {
    used.add(match[1]);
  }
  for (const name of Object.values(FIELD_ICON_IDS)) used.add(name);
  used.add(ERROR_ICON_ID);
  return used;
}

test('every field key names a drawing the page declares', () => {
  const declared = declaredDrawings();

  for (const schema of SCHEMAS) {
    for (const field of schema.fields) {
      const drawing = FIELD_ICON_IDS[field.key];
      assert.ok(drawing, `field "${field.key}" in content type "${schema.id}" has no drawing`);
      assert.ok(declared.has(drawing), `field "${field.key}" names "${drawing}", which the page does not declare`);
    }
  }
});

test('the catalogue adds no key that no content type uses', () => {
  const declaredKeys = new Set();
  for (const schema of SCHEMAS) {
    for (const field of schema.fields) declaredKeys.add(field.key);
  }

  const stale = Object.keys(FIELD_ICON_IDS).filter((key) => !declaredKeys.has(key));
  assert.deepEqual(stale, [], 'the icon catalogue names field keys no content type declares');
});

test('the error drawing exists', () => {
  assert.ok(declaredDrawings().has(ERROR_ICON_ID), `the page does not declare "${ERROR_ICON_ID}"`);
});

test('no declared drawing sits unused', () => {
  const unused = [...declaredDrawings()].filter((name) => !usedDrawings().has(name));
  assert.deepEqual(unused, [], 'the page declares drawings that nothing asks for');
});

test('the page declares no duplicate drawing', () => {
  const ids = [...MARKUP.matchAll(/<symbol id="(icon-[\w-]+)"/g)].map((match) => match[1]);
  const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
  assert.deepEqual(duplicates, [], 'a drawing id is declared twice');
});
