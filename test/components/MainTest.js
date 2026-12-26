const { test } = require('node:test');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const { chromium } = require('playwright');
const images = require('../../src/data/imgdata.json');

test('the built gallery loads every photograph and flips the centered card', async t => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE, channel: 'chromium' });
  t.after(() => browser.close());
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(pathToFileURL(path.resolve('build/index.html')).href);
  assert.deepEqual(errors, []);
  assert.equal(await page.locator('figure img').count(), images.length);
  assert.ok(await page.locator('figure img').evaluateAll(list => list.every(img => img.naturalWidth > 0)));
  assert.equal(await page.locator('.controller-unit').count(), images.length);
  const center = page.locator('.controller-unit.is-center');
  await center.click({ timeout: 3000 });
  assert.equal(await page.locator('.img-figure.is-inverse').count(), 1);
  await center.click();
  assert.equal(await page.locator('.img-figure.is-inverse').count(), 0);
  assert.deepEqual(errors, []);
});
