import test from 'node:test';
import assert from 'node:assert/strict';

import { firefox, webkit } from 'playwright';

import { startStaticServer } from '../helpers/static-server.js';

/**
 * Responsive breakpoint guard.
 *
 * BLUEPRINT.md section 12 fixes the switch at 768 px: the two panes stack below
 * it, settings first and the preview with its export controls below, and stand
 * side by side at it and above. The value drifted to 720 px once before, so both
 * sides of the boundary are checked here rather than trusting the stylesheet.
 *
 * The guard also checks what replaced the old pane switcher: no switcher element
 * may come back, both panes stay visible at every width, the page never scrolls
 * sideways, and the paragraph above the panes keeps the panes' width. The column
 * widths come from tokens, so no media query repeats them.
 */

const WIDTHS = [
  { width: 320, expectStacked: true },
  { width: 390, expectStacked: true },
  { width: 767, expectStacked: true },
  { width: 768, expectStacked: false },
  { width: 1440, expectStacked: false }
];

const ENGINES = { firefox, webkit };

test('layout stacks panes below 768 px', async (suite) => {
  const server = await startStaticServer();
  const browsers = new Map();
  for (const [engineName, engine] of Object.entries(ENGINES)) {
    browsers.set(engineName, await engine.launch());
  }

  suite.after(async () => {
    for (const browser of browsers.values()) {
      await browser.close();
    }
    await server.close();
  });

  for (const [engineName, browser] of browsers) {
    for (const { width, expectStacked } of WIDTHS) {
      await suite.test(`${engineName} at ${width} px`, async () => {
        const context = await browser.newContext({ viewport: { width, height: 800 } });
        const page = await context.newPage();
        const problems = [];
        page.on('pageerror', (error) => problems.push(error.message));

        try {
          await page.goto(server.url, { waitUntil: 'load' });
          await page.waitForFunction(
            () => document.getElementById('symbolInfo').textContent.includes('Version'),
            { timeout: 10000 }
          );

          // The pane switcher is gone. A phone shows both panes at once, so no
          // control is needed to move between them.
          assert.equal(
            await page.locator('.tab-strip, .tab, [role="tablist"]').count(),
            0,
            `no pane switcher may be on the page at ${width} px`
          );

          assert.equal(
            await page.isVisible('#settings-panel'),
            true,
            `the settings pane must show at ${width} px`
          );
          assert.equal(
            await page.isVisible('.panel-preview'),
            true,
            `the preview pane must show at ${width} px`
          );
          assert.equal(
            await page.isVisible('#saveButton'),
            true,
            `the export controls must be reachable at ${width} px`
          );

          const boxes = await page.evaluate(() => {
            const box = (selector) => {
              const rect = document.querySelector(selector).getBoundingClientRect();
              return { top: rect.top, bottom: rect.bottom, left: rect.left };
            };
            return { settings: box('#settings-panel'), preview: box('.panel-preview') };
          });

          if (expectStacked) {
            assert.ok(
              boxes.preview.top >= boxes.settings.bottom - 1,
              `the preview pane must sit below the settings pane at ${width} px: preview top ${Math.round(
                boxes.preview.top
              )}, settings bottom ${Math.round(boxes.settings.bottom)}`
            );
            assert.ok(
              Math.abs(boxes.preview.left - boxes.settings.left) <= 1,
              `the stacked panes must start on the same line at ${width} px`
            );
          } else {
            assert.ok(
              boxes.preview.left > boxes.settings.left,
              `the preview pane must stand to the right of the settings pane at ${width} px`
            );
            assert.ok(
              Math.abs(boxes.preview.top - boxes.settings.top) <= 1,
              `the panes must start on the same line at ${width} px`
            );
          }

          const sideways = await page.evaluate(
            () => document.documentElement.scrollWidth - window.innerWidth
          );
          assert.ok(sideways <= 0, `the page scrolls ${sideways} px sideways at ${width} px`);

          // The paragraph above the panes spans the width the panes take, so it
          // reads left to right as one band instead of sitting over one column.
          const band = await page.evaluate(() => {
            const text = document.querySelector('.app-description').getBoundingClientRect();
            const panes = document.querySelector('.layout').getBoundingClientRect();
            return {
              left: Math.abs(text.left - panes.left),
              right: Math.abs(text.right - panes.right)
            };
          });
          assert.ok(
            band.left <= 1,
            `the description starts ${band.left} px away from the panes' left edge at ${width} px`
          );
          assert.ok(
            band.right <= 1,
            `the description misses the panes' right edge by ${band.right} px at ${width} px`
          );

          assert.deepEqual(problems, [], `script errors in ${engineName} at ${width} px`);
        } finally {
          await context.close();
        }
      });
    }
  }
});
