#!/usr/bin/env node
// Runtime smoke test for the Vue 3 and Svelte 5 wrappers.
// Builds tests/frameworks with Vite, serves it, then drives real interactions in Chromium.
import { build } from 'vite';
import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, '.tmp', 'frameworks');
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
};

console.log('[frameworks] building Vue + Svelte harness…');
await build({ configFile: join(ROOT, 'tests', 'frameworks', 'vite.config.mjs'), logLevel: 'warn' });

const server = createServer((req, res) => {
  const clean = decodeURIComponent((req.url || '/').split('?')[0]);
  if (clean === '/favicon.ico') {
    res.writeHead(204);
    res.end();
    return;
  }
  const file = join(OUT, clean === '/' ? 'vue.html' : clean);
  if (!file.startsWith(OUT) || !existsSync(file)) {
    res.writeHead(404);
    res.end('not found');
    return;
  }
  res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' });
  res.end(readFileSync(file));
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;

// Prefer CHROME_PATH (CI pins the runner's stable Chrome); locally fall back to an installed Chrome.
const executablePath =
  process.env.CHROME_PATH ||
  (process.env.CI
    ? undefined
    : ['/usr/bin/google-chrome', '/usr/bin/chromium'].find((candidate) => existsSync(candidate)));
const browser = await chromium.launch({
  ...(executablePath ? { executablePath } : {}),
  args: ['--no-sandbox'],
});
const context = await browser.newContext({ viewport: { width: 1100, height: 1400 } });

const failures = [];
const passes = [];

async function expect(name, fn) {
  try {
    await fn();
    passes.push(name);
  } catch (error) {
    failures.push(`${name}: ${error.message.split('\n')[0]}`);
  }
}

async function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function runFramework(framework) {
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.goto(`http://127.0.0.1:${port}/${framework}.html`, { waitUntil: 'load' });
  const tag = (name) => `${framework} · ${name}`;

  await expect(tag('mounts all 13 components'), async () => {
    const count = await page.locator('main > section').count();
    await assert(count === 13, `expected 13 sections, got ${count}`);
  });

  await expect(tag('toggle-switch toggles'), async () => {
    const input = page.locator('[data-test="toggle"] input[role="switch"]');
    await page.locator('[data-test="toggle"] .v-toggle__track').click();
    await assert(await input.isChecked(), 'switch did not become checked');
    await assert((await page.locator('[data-test="toggle"] .v-toggle__label').textContent()) === '开关', 'label missing');
  });

  await expect(tag('check-draw checks'), async () => {
    const input = page.locator('[data-test="check"] input[type="checkbox"]');
    await input.click();
    await assert(await input.isChecked(), 'checkbox did not become checked');
  });

  await expect(tag('tabs-slide switches + moves pill'), async () => {
    const tabs = page.locator('[data-test="tabs"] [role="tab"]');
    await tabs.nth(1).click();
    await assert((await tabs.nth(1).getAttribute('aria-selected')) === 'true', 'tab aria-selected not updated');
    const panel = page.locator('[data-test="tabs"] [role="tabpanel"].is-active');
    await assert((await panel.count()) === 1, 'active panel missing');
    await assert((await panel.textContent()).includes('第二页'), 'panel content did not switch');
    const width = await page.locator('[data-test="tabs"] .v-tabs__pill').evaluate((el) => el.style.getPropertyValue('--w'));
    await assert(width && width !== '0px', `pill --w not measured (got "${width}")`);
  });

  await expect(tag('tabs-slide keyboard navigation'), async () => {
    await page.locator('[data-test="tabs"] [role="tab"]').nth(1).focus();
    await page.keyboard.press('ArrowLeft');
    const first = page.locator('[data-test="tabs"] [role="tab"]').nth(0);
    await assert((await first.getAttribute('aria-selected')) === 'true', 'ArrowLeft did not select previous tab');
    await assert(await first.evaluate((el) => el === document.activeElement), 'focus did not follow selection');
  });

  await expect(tag('accordion-morph opens item'), async () => {
    const triggers = page.locator('[data-test="accordion"] .v-accordion__trigger');
    await triggers.nth(1).click();
    await assert((await triggers.nth(1).getAttribute('aria-expanded')) === 'true', 'second item did not expand');
    await assert((await triggers.nth(0).getAttribute('aria-expanded')) === 'false', 'first item did not collapse');
  });

  await expect(tag('input-feedback validates'), async () => {
    const input = page.locator('[data-test="input"] input[type="email"]');
    await input.fill('not-an-email');
    await page.locator('[data-test="input"] .v-field__submit').click();
    await assert((await page.locator('[data-test="input"] .v-field').getAttribute('data-state')) === 'error', 'invalid email not flagged');
    await input.fill('hi@vela.dev');
    await page.locator('[data-test="input"] .v-field__submit').click();
    await assert((await page.locator('[data-test="input"] .v-field').getAttribute('data-state')) === 'success', 'valid email not accepted');
  });

  await expect(tag('digit-roll animates to value'), async () => {
    await page.waitForTimeout(900);
    const label = await page.locator('[data-test="digit"] .v-digits').getAttribute('aria-label');
    await assert(label.startsWith('12'), `digit aria-label is "${label}"`);
  });

  await expect(tag('modal-scale opens + closes on Escape'), async () => {
    await page.locator('[data-test="modal"] [data-open]').click();
    const modal = page.locator('.v-modal.is-open');
    await modal.waitFor({ state: 'visible', timeout: 2000 });
    await assert((await modal.getAttribute('aria-modal')) === 'true', 'aria-modal missing');
    await page.keyboard.press('Escape');
    await modal.waitFor({ state: 'detached', timeout: 2000 });
  });

  await expect(tag('toast-stack pushes a toast'), async () => {
    await page.locator('[data-test="toast"] [data-toast]').click();
    const toast = page.locator('.v-toast').first();
    await toast.waitFor({ state: 'visible', timeout: 2000 });
    await page.waitForTimeout(120);
    await assert((await toast.textContent()).includes('已保存'), 'toast title missing');
    await assert((await toast.getAttribute('data-variant')) === 'success', 'toast variant wrong');
    await assert(!(await toast.evaluate((el) => el.classList.contains('is-entering'))), 'toast stuck in entering state');
  });

  await expect(tag('spotlight-card tracks pointer'), async () => {
    const card = page.locator('[data-test="spot"] .v-spot');
    await card.scrollIntoViewIfNeeded();
    const box = await card.boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    const mx = await card.evaluate((el) => el.style.getPropertyValue('--mx'));
    await assert(mx && mx !== '0px', `--mx not set (got "${mx}")`);
  });

  await expect(tag('tilt-card tilts + resets'), async () => {
    const card = page.locator('[data-test="tilt"] .v-tilt');
    await card.scrollIntoViewIfNeeded();
    const box = await card.boundingBox();
    await page.mouse.move(box.x + box.width * 0.8, box.y + box.height * 0.3);
    await assert(await card.evaluate((el) => el.classList.contains('is-active')), 'tilt did not activate');
    const rx = await card.locator('.v-tilt__inner').evaluate((el) => el.style.getPropertyValue('--rx'));
    await assert(rx && rx !== '0deg', `--rx not set (got "${rx}")`);
    await page.mouse.move(5, 5);
    await assert(!(await card.evaluate((el) => el.classList.contains('is-active'))), 'tilt did not reset on leave');
  });

  await expect(tag('text-reveal runs on view'), async () => {
    await page.locator('[data-test="text"] .v-reveal').scrollIntoViewIfNeeded();
    await page.waitForFunction(
      () => document.querySelector('[data-test="text"] .v-reveal')?.classList.contains('is-run'),
      null,
      { timeout: 2000 },
    );
  });

  await expect(tag('shimmer + aurora render'), async () => {
    await assert((await page.locator('[data-test="shimmer"] .v-shimmer').count()) === 1, 'shimmer missing');
    await assert((await page.locator('[data-test="aurora"] .v-aurora__blob').count()) === 3, 'aurora blobs missing');
  });

  await expect(tag('no runtime console errors'), async () => {
    await assert(errors.length === 0, errors.join(' | '));
  });

  await page.close();
}

try {
  for (const framework of ['vue', 'svelte']) {
    console.log(`[frameworks] testing ${framework}…`);
    await runFramework(framework);
  }
} finally {
  await browser.close();
  server.close();
}

console.log(`\n  passed: ${passes.length}`);
if (failures.length) {
  console.error(`  failed: ${failures.length}`);
  failures.forEach((failure) => console.error(`   - ${failure}`));
  process.exit(1);
}
console.log('  ✓ Vue & Svelte wrappers behave like the React originals\n');
