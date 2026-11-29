import test from 'node:test';
import assert from 'node:assert/strict';

import { startStaticServer } from '../helpers/static-server.js';
import { openMatrix, closeMatrix } from '../helpers/browser-matrix.js';

/**
 * Page identity and decoration independence.
 *
 * BLUEPRINT.md section 14 requirements 9, 10, and 14. The header carries the page
 * heading with one description line, the footer carries the author line and both
 * links, every control carries a name, and withholding the decoration sheet
 * leaves every heading, control, and message in place.
 */

const PANEL_HEADINGS = ['Settings', 'Content', 'Style', 'Centre image', 'Preview', 'Export size'];

/** Open the page and wait for the first code to be drawn. */
async function openPage(server, session, { withoutDecoration = false } = {}) {
  const page = await session.context.newPage();
  const scriptErrors = [];
  page.on('pageerror', (error) => scriptErrors.push(error.message));

  if (withoutDecoration) {
    await page.route('**/css/decor.css', (route) => route.abort());
  }

  await page.goto(server.url, { waitUntil: 'load' });
  await page.waitForFunction(
    () => {
      const info = document.getElementById('symbolInfo');
      return Boolean(info && info.textContent.includes('Version'));
    },
    { timeout: 10000 }
  );

  return { page, scriptErrors };
}

const SCENARIOS = [
  {
    name: 'the header names the page and describes it',
    async run(page) {
      assert.equal(await page.locator('h1').count(), 1, 'the page needs exactly one top heading');
      assert.match(await page.textContent('.app-name'), /QGen/);
      assert.match(await page.textContent('.app-description'), /nothing is sent to a server/i);

      // The description sits inside the header block, so it takes the header's
      // width instead of a width measured against the panes.
      assert.equal(
        await page.locator('.app-header .app-description').count(),
        1,
        'the description must sit inside the header block'
      );
      assert.equal(
        await page.locator('.app-header .header-row .app-name').count(),
        1,
        'the page heading must sit in the header row'
      );
      assert.equal(
        await page.locator('.app-header .header-row .brand-icon').count(),
        1,
        'the page drawing must share the header row with the heading'
      );
    }
  },
  {
    name: 'the heading levels step down in size',
    async run(page) {
      const sizes = await page.evaluate(() => {
        const sizeOf = (selector) =>
          Number.parseFloat(getComputedStyle(document.querySelector(selector)).fontSize);
        return {
          page: sizeOf('.app-name'),
          panel: sizeOf('.panel-title'),
          group: sizeOf('.section-title'),
          label: sizeOf('.field label')
        };
      });

      // Three reading levels, each one a step rather than a nudge, so the eye
      // finds the panel boundary before it reads the fields (BLUEPRINT.md
      // section 11 rule 2).
      assert.ok(
        sizes.page >= sizes.panel * 1.15,
        `the page heading is ${sizes.page} px against a panel heading of ${sizes.panel} px`
      );
      assert.ok(
        sizes.panel >= sizes.group * 1.15,
        `a panel heading is ${sizes.panel} px against a group heading of ${sizes.group} px`
      );
      assert.ok(
        sizes.group >= sizes.label,
        `a group heading is ${sizes.group} px against a control name of ${sizes.label} px`
      );
      assert.ok(sizes.page >= 26, `the page heading is only ${sizes.page} px`);
    }
  },
  {
    name: 'the footer carries the author and both links',
    async run(page) {
      assert.equal(
        (await page.textContent('.footer-line')).trim(),
        'Created by: Arnulf Heimsbakk'
      );

      const links = await page.$$eval('.footer-link', (anchors) => anchors.map((a) => a.href));
      assert.deepEqual(links, ['https://sanntid.org/', 'https://github.com/aheimsbakk/qgen']);

      for (const anchor of await page.$$('.footer-link')) {
        const box = await anchor.boundingBox();
        assert.ok(box.height >= 44, `a footer link is ${box.height} px tall, below the 44 px floor`);
      }
    }
  },
  {
    name: 'every panel and group heading is present',
    async run(page) {
      const headings = await page.$$eval('h2, h3', (nodes) => nodes.map((node) => node.textContent.trim()));
      for (const heading of PANEL_HEADINGS) {
        assert.ok(headings.includes(heading), `the "${heading}" heading is missing`);
      }

      // Phone viewports keep one pane hidden, so only the settings pane is
      // checked for visibility here. The pane switch itself is covered by
      // browser.test.js.
      for (const heading of await page.$$('#settings-panel h2, #settings-panel h3')) {
        assert.equal(await heading.isVisible(), true);
      }
    }
  },
  {
    name: 'label drawings paint at a usable size',
    async run(page) {
      const counts = await page.evaluate(() => {
        const samples = [];
        for (const drawing of document.querySelectorAll('#settings-panel .label-icon, #settings-panel .heading-icon')) {
          // Controls for a centre image that is not chosen stay hidden, so their
          // drawings have no box to measure.
          if (drawing.getClientRects().length === 0) continue;
          const box = drawing.getBoundingClientRect();
          samples.push([drawing.getAttribute('class'), box.width, box.height]);
        }
        return {
          measured: samples.length,
          samples
        };
      });

      assert.ok(counts.measured >= 6, `only ${counts.measured} visible drawings were measured`);
      for (const [name, width, height] of counts.samples) {
        assert.ok(width >= 16 && height >= 16, `the "${name}" drawing paints at ${width} by ${height} px`);
      }
    }
  },
  {
    name: 'every control carries a name',
    async run(page) {
      // Four controls take their name from the heading above them instead of
      // repeating it as a label. The name still has to reach assistive
      // technology, so it sits on the control (BLUEPRINT.md section 10).
      const settingsNames = [
        ['schemaTypeSelect', 'Content type'],
        ['moduleShapeSelect', 'Module shape'],
        ['overlayKindSelect', 'Centre image']
      ];

      for (const [, name] of settingsNames) {
        // A role query answers with the name the browser computed, which proves
        // the name reaches assistive technology rather than only sitting in the
        // markup.
        const found = await page.getByRole('combobox', { name }).count();
        assert.equal(found, 1, `no control is named "${name}"`);
      }

      const exportFound = await page.getByRole('combobox', { name: 'Export size' }).count();
      assert.equal(exportFound, 1, 'no control is named "Export size"');

      // Nothing may end up nameless: either a visible label or an accessible
      // name (BLUEPRINT.md section 14 requirement 14).
      const nameless = await page.$$eval(
        '.field-control, .button',
        (nodes) => nodes
          .filter((node) => !node.getAttribute('aria-label'))
          .filter((node) => !node.labels || node.labels.length === 0)
          .filter((node) => !(node.textContent || '').trim())
          .map((node) => node.id || node.tagName)
      );
      assert.deepEqual(nameless, [], 'a control carries neither a visible label nor an accessible name');
    }
  },
  {
    name: 'withholding the decoration sheet changes nothing readable',
    async run(page) {
      for (const heading of await page.$$('#settings-panel h2, #settings-panel h3')) {
        assert.equal(await heading.isVisible(), true);
      }

      assert.equal(await page.isVisible('#field-url'), true);
      assert.match(await page.textContent('#payloadMeter'), /^Payload: \d+ characters\./);

      assert.equal(await page.isVisible('#saveButton'), true);
    }
  }
];

test('page identity and decoration', async (suite) => {
  const server = await startStaticServer();
  const sessions = await openMatrix();

  suite.after(async () => {
    await closeMatrix(sessions);
    await server.close();
  });

  for (const scenario of SCENARIOS) {
    for (const session of sessions) {
      const withoutDecoration = scenario.name.startsWith('withholding');

      await suite.test(`${scenario.name} — ${session.name}`, async () => {
        const { page, scriptErrors } = await openPage(server, session, { withoutDecoration });
        try {
          await scenario.run(page, session);
          assert.deepEqual(scriptErrors, [], `script errors in ${session.name}`);
        } finally {
          await page.close();
        }
      });
    }
  }
});
