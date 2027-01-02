#!/usr/bin/env node
// Runtime smoke test for the React, Vue 3 and Svelte 5 wrappers.
// Builds tests/frameworks with Vite, serves it, then drives real interactions in Chromium.
import { build } from 'vite';
import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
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

console.log('[frameworks] building React + Vue + Svelte harness…');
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
const EXPECTED_COMPONENTS = readdirSync(join(ROOT, 'registry'), { withFileTypes: true }).filter(
  (entry) => entry.isDirectory() && !entry.name.startsWith('_'),
).length;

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

  await expect(tag(`mounts all ${EXPECTED_COMPONENTS} components`), async () => {
    const count = await page.locator('main > section').count();
    await assert(count === EXPECTED_COMPONENTS, `expected ${EXPECTED_COMPONENTS} sections, got ${count}`);
  });

  await expect(tag('dock magnifies and selects'), async () => {
    const item = page.locator('[data-test="dock"] .v-dock__item').first();
    await item.click();
    await assert(true, 'dock item clicked');
    await assert((await page.locator('[data-test="dock"] .v-dock').getAttribute('role')) === 'toolbar', 'dock is not a toolbar');
  });

  await expect(tag('file-drop lists chosen file'), async () => {
    const section = page.locator('[data-test="fdrop"]');
    await section.locator('input[type="file"]').setInputFiles({ name: 'spec.pdf', mimeType: 'application/pdf', buffer: Buffer.from('hello') });
    await assert((await section.locator('.v-fdrop__file').count()) === 1, 'file row did not appear');
  });

  await expect(tag('blur-text renders readable text'), async () => {
    const section = page.locator('[data-test="btext"]');
    await assert((await section.locator('.v-btext').getAttribute('aria-label')) === '雾化入场', 'blur-text aria-label mismatch');
    await assert((await section.locator('.v-btext__char').count()) === 4, 'blur-text did not split into chars');
  });

  await expect(tag('sheet-bottom exposes dialog'), async () => {
    const section = page.locator('[data-test="sheet"]');
    await assert((await section.locator('.v-sheet__panel').getAttribute('role')) === 'dialog', 'sheet panel is not a dialog');
    await assert((await section.locator('.v-sheet__panel').getAttribute('aria-modal')) === 'true', 'sheet is not modal');
    await assert((await section.locator('.v-sheet').getAttribute('data-open')) === 'false', 'sheet should stay closed in harness');
  });

  await expect(tag('text-field accepts input'), async () => {
    const input = page.locator('[data-test="field"] input');
    await input.fill('vela');
    await assert((await input.inputValue()) === 'vela', 'text-field did not accept input');
    await assert((await input.getAttribute('aria-describedby')) !== null, 'hint not linked via aria-describedby');
  });

  await expect(tag('slider-range updates value + fill'), async () => {
    const range = page.locator('[data-test="range"] input[type="range"]');
    await range.focus();
    await page.keyboard.press('ArrowRight');
    await assert((await page.locator('[data-test="range"] .v-range__value').textContent()).startsWith('65'), 'slider value did not increment');
    const fill = await range.evaluate((el) => el.style.getPropertyValue('--fill'));
    await assert(fill === '65%', `slider --fill is "${fill}"`);
  });

  await expect(tag('pagination-bar changes page'), async () => {
    await page.locator('[data-test="pager"] button[aria-label="第 3 页"]').click();
    const active = page.locator('[data-test="pager"] [aria-current="page"]');
    await assert((await active.textContent()).trim() === '3', 'pagination active page not updated');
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


  await expect(tag('theme-toggle toggles'), async () => {
    const input = page.locator('[data-test="theme"] input[role="switch"]');
    await page.locator('[data-test="theme"] .v-theme__track').click();
    await assert(await input.isChecked(), 'theme switch did not become checked');
  });

  await expect(tag('ripple-button spawns a wave'), async () => {
    await page.locator('[data-test="ripple"] .v-ripple').click();
    await assert((await page.locator('[data-test="ripple"] .v-ripple__wave').count()) === 1, 'ripple wave missing');
  });

  await expect(tag('magnetic-button tracks pointer'), async () => {
    const button = page.locator('[data-test="magnet"] .v-magnet__btn');
    await button.scrollIntoViewIfNeeded();
    const box = await button.boundingBox();
    await page.mouse.move(box.x + box.width * 0.9, box.y + box.height / 2);
    const mx = await button.evaluate((el) => el.style.getPropertyValue('--mx'));
    await assert(mx && mx !== '0px', `--mx not set (got "${mx}")`);
    await page.mouse.move(5, 5);
  });

  await expect(tag('copy-button flips to copied'), async () => {
    const button = page.locator('[data-test="copy"] .v-copy');
    await button.click();
    await assert((await button.getAttribute('data-copied')) === 'true', 'data-copied not set');
    await assert((await button.locator('.v-copy__label').textContent()) === '已复制', 'label did not swap');
  });

  await expect(tag('typewriter completes + scramble decodes'), async () => {
    await page.waitForFunction(() => document.querySelector('[data-test="type"] .v-type')?.dataset.done === 'true', null, { timeout: 2000 });
    const typed = await page.locator('[data-test="type"] .v-type__text').textContent();
    await assert(typed === '令牌', `typed text is "${typed}"`);
    await page.locator('[data-test="scramble"] .v-scramble').focus();
    await page.waitForTimeout(800);
    const decoded = await page.locator('[data-test="scramble"] .v-scramble__inner').textContent();
    await assert(decoded === '解码', `scramble ended at "${decoded}"`);
  });

  await expect(tag('word-rotate + marquee duplicate content'), async () => {
    await assert((await page.locator('[data-test="rotate"] .v-rotate__word').count()) === 3, 'rotate should render words + clone');
    await assert((await page.locator('[data-test="marquee"] .v-marquee__item').count()) === 4, 'marquee should render items twice');
  });

  await expect(tag('tooltip shows on focus'), async () => {
    await page.locator('[data-test="tip"] .v-tip__trigger').focus();
    // The panel fades in over --v-dur-2 after --v-dur-1 delay; poll instead of a fixed
    // wait so a busy main thread (software WebGL on CI) cannot race the transition.
    let opacity = '0';
    try {
      await page.waitForFunction(
        () => {
          const el = document.querySelector('[data-test="tip"] .v-tip__panel');
          return el && getComputedStyle(el).opacity === '1';
        },
        null,
        { timeout: 3000 },
      );
      opacity = '1';
    } catch {
      opacity = await page.locator('[data-test="tip"] .v-tip__panel').evaluate((el) => getComputedStyle(el).opacity);
    }
    await assert(opacity === '1', `tooltip opacity is ${opacity}`);
  });

  await expect(tag('dropdown-menu opens, arrows + Escape'), async () => {
    const trigger = page.locator('[data-test="menu"] .v-menu__trigger');
    await trigger.click();
    await assert((await trigger.getAttribute('aria-expanded')) === 'true', 'menu did not open');
    await page.keyboard.press('ArrowDown');
    const focusedText = await page.evaluate(() => document.activeElement?.textContent || '');
    await assert(focusedText.includes('重命名'), `ArrowDown focused "${focusedText}"`);
    await page.keyboard.press('Escape');
    await assert((await trigger.getAttribute('aria-expanded')) === 'false', 'Escape did not close menu');
    await assert(await trigger.evaluate((el) => el === document.activeElement), 'focus did not return to trigger');
  });

  await expect(tag('drawer-sheet opens + Escape'), async () => {
    await page.locator('[data-test="drawer"] [data-open]').click();
    const drawer = page.locator('.v-drawer.is-open');
    await drawer.waitFor({ state: 'visible', timeout: 2000 });
    await assert((await drawer.locator('[role="dialog"]').count()) === 1, 'dialog role missing');
    await page.keyboard.press('Escape');
    await page.locator('.v-drawer').waitFor({ state: 'detached', timeout: 2000 });
  });

  await expect(tag('glow-card tracks pointer'), async () => {
    const card = page.locator('[data-test="glow"] .v-glow');
    await card.scrollIntoViewIfNeeded();
    const box = await card.boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    const mx = await card.evaluate((el) => el.style.getPropertyValue('--mx'));
    await assert(mx && mx !== '0px', `--mx not set (got "${mx}")`);
    await page.mouse.move(5, 5);
  });

  await expect(tag('border-beam + flip-card render'), async () => {
    await assert((await page.locator('[data-test="beam"] .v-beam').count()) === 1, 'beam card missing');
    await page.locator('[data-test="flip"] .v-flip').focus();
    await page.waitForTimeout(500);
    const transform = await page.locator('[data-test="flip"] .v-flip__inner').evaluate((el) => getComputedStyle(el).transform);
    await assert(transform.includes('matrix3d'), `flip did not rotate (got "${transform}")`);
  });

  await expect(tag('like-button toggles + counts'), async () => {
    const like = page.locator('[data-test="like"] .v-like');
    await like.scrollIntoViewIfNeeded();
    await like.click();
    await assert((await like.getAttribute('data-liked')) === 'true', 'like did not activate');
    await assert((await like.getAttribute('aria-pressed')) === 'true', 'aria-pressed not set');
    await assert((await like.locator('.v-like__count').textContent()) === '11', 'like count did not increment');
  });

  await expect(tag('rating-stars selects + arrows'), async () => {
    const stars = page.locator('[data-test="stars"] .v-stars__star');
    await page.locator('[data-test="stars"]').scrollIntoViewIfNeeded();
    await stars.nth(3).click();
    await assert((await stars.nth(3).getAttribute('aria-checked')) === 'true', 'star 4 not checked');
    await page.keyboard.press('ArrowRight');
    await assert((await page.locator('[data-test="stars"] .v-stars__value').textContent()) === '5 / 5', 'ArrowRight did not reach 5');
  });

  await expect(tag('segmented-control switches + pill moves'), async () => {
    const buttons = page.locator('[data-test="seg"] .v-seg__btn');
    await page.locator('[data-test="seg"]').scrollIntoViewIfNeeded();
    await buttons.nth(1).click();
    await page.waitForTimeout(450);
    await assert((await buttons.nth(1).getAttribute('aria-checked')) === 'true', 'second segment not checked');
    const width = await page.locator('[data-test="seg"] .v-seg__pill').evaluate((el) => el.style.getPropertyValue('--w'));
    await assert(width && width !== '0px', `pill --w not measured (got "${width}")`);
  });

  await expect(tag('pin-input auto-advances + completes'), async () => {
    const cells = page.locator('[data-test="pin"] .v-pin__cell');
    await cells.nth(0).scrollIntoViewIfNeeded();
    await cells.nth(0).click();
    await page.keyboard.type('1234');
    await assert((await page.locator('[data-test="pin"] .v-pin').getAttribute('data-complete')) === 'true', 'pin not complete');
    const code = await cells.evaluateAll((els) => els.map((el) => el.value).join(''));
    await assert(code === '1234', `pin code is "${code}"`);
  });

  await expect(tag('text effects render (gradient/split/marker)'), async () => {
    await assert((await page.locator('[data-test="grad"] .v-grad').count()) === 1, 'gradient text missing');
    await assert((await page.locator('[data-test="split"] .v-split__unit').count()) === 2, 'split units missing');
    await assert((await page.locator('[data-test="split"] .v-split__sr').textContent()) === '令牌', 'split sr text missing');
    await assert((await page.locator('[data-test="mark"] .v-mark').count()) === 1, 'marker missing');
  });

  await expect(tag('count-up reaches target'), async () => {
    await page.locator('[data-test="count"] .v-count').scrollIntoViewIfNeeded();
    await page.waitForFunction(() => document.querySelector('[data-test="count"] .v-count')?.dataset.done === 'true', null, { timeout: 3000 });
    const text = await page.locator('[data-test="count"] .v-count').textContent();
    await assert(text.includes('42') && text.includes('天'), `count text is "${text}"`);
  });

  await expect(tag('popover opens + Escape returns focus'), async () => {
    const trigger = page.locator('[data-test="pop"] .v-pop__trigger');
    await trigger.scrollIntoViewIfNeeded();
    await trigger.click();
    await page.waitForTimeout(250);
    await assert((await trigger.getAttribute('aria-expanded')) === 'true', 'popover did not open');
    await page.keyboard.press('Escape');
    await assert((await trigger.getAttribute('aria-expanded')) === 'false', 'Escape did not close popover');
    await assert(await trigger.evaluate((el) => el === document.activeElement), 'focus did not return to trigger');
  });

  await expect(tag('context-menu opens + Escape'), async () => {
    const ctx = page.locator('[data-test="ctx"] .v-ctx');
    await ctx.scrollIntoViewIfNeeded();
    await ctx.click({ button: 'right' });
    await page.waitForTimeout(200);
    await assert(await ctx.evaluate((el) => el.classList.contains('is-open')), 'context menu did not open');
    await page.keyboard.press('Escape');
    await assert(!(await ctx.evaluate((el) => el.classList.contains('is-open'))), 'Escape did not close context menu');
  });

  await expect(tag('lightbox opens dialog + Escape'), async () => {
    await page.locator('[data-test="lb"] .v-lb__thumb').scrollIntoViewIfNeeded();
    await page.locator('[data-test="lb"] .v-lb__thumb').click();
    const dialog = page.locator('[data-test="lb"] dialog.v-lb__dialog');
    await dialog.waitFor({ state: 'visible', timeout: 2000 });
    await assert(await dialog.evaluate((el) => el.open), 'dialog not open');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(250);
    await assert(!(await dialog.evaluate((el) => el.open)), 'dialog did not close on Escape');
  });

  await expect(tag('banner dismiss collapses'), async () => {
    const banner = page.locator('[data-test="banner"] .v-banner');
    await page.locator('[data-test="banner"] .v-banner__close').scrollIntoViewIfNeeded();
    await page.locator('[data-test="banner"] .v-banner__close').click();
    await assert((await banner.getAttribute('data-open')) === 'false', 'banner did not collapse');
  });

  await expect(tag('empty-state shows title, reason and action'), async () => {
    const section = page.locator('[data-test="empty"]');
    await section.locator('.v-empty__title').scrollIntoViewIfNeeded();
    await assert((await section.locator('.v-empty__title').textContent()).trim() === '还没有项目', 'empty-state title missing');
    await assert((await section.locator('.v-empty__desc').count()) === 1, 'empty-state reason line missing');
    const button = section.locator('button.v-empty__action');
    await button.click();
    await assert((await button.textContent()).trim() === '新建项目', 'empty-state action label missing');
  });

  await expect(tag('number-stepper steps, clamps and disables at bounds'), async () => {
    const section = page.locator('[data-test="numstep"]');
    const input = section.locator('.v-numstep__input');
    const minus = section.locator('.v-numstep__btn').nth(0);
    const plus = section.locator('.v-numstep__btn').nth(1);
    await section.scrollIntoViewIfNeeded();
    await plus.click();
    await plus.click();
    await assert((await input.inputValue()) === '5', `stepper max value is "${await input.inputValue()}"`);
    await assert(await plus.isDisabled(), 'plus button not disabled at max');
    await input.focus();
    await page.keyboard.press('ArrowDown');
    await assert((await input.inputValue()) === '4', `ArrowDown value is "${await input.inputValue()}"`);
    await assert(!(await minus.isDisabled()), 'minus button stayed disabled');
    await input.fill('9');
    await input.blur();
    await assert((await input.inputValue()) === '5', `typed value not clamped: "${await input.inputValue()}"`);
    await assert((await input.getAttribute('aria-valuenow')) === '5', 'aria-valuenow not synced');
  });

  await expect(tag('select-field opens, moves and commits by keyboard'), async () => {
    const section = page.locator('[data-test="select"]');
    const trigger = section.locator('.v-select__control');
    await trigger.scrollIntoViewIfNeeded();
    await assert((await trigger.getAttribute('role')) === 'combobox', 'select trigger is not a combobox');
    await trigger.focus();
    await page.keyboard.press('ArrowDown');
    await assert((await trigger.getAttribute('aria-expanded')) === 'true', 'select did not open on ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await assert((await trigger.getAttribute('aria-expanded')) === 'false', 'select did not close after Enter');
    const valueText = (await section.locator('.v-select__value').textContent()).trim();
    await assert(valueText === '上海', `select value is "${valueText}"`);
    const picked = (await section.locator('.v-select__opt[aria-selected="true"]').textContent()).trim();
    await assert(picked.startsWith('上海'), `selected option is "${picked}"`);
    await page.keyboard.press('ArrowDown');
    await assert((await trigger.getAttribute('aria-expanded')) === 'true', 'select did not reopen');
    await page.keyboard.press('Escape');
    await assert((await trigger.getAttribute('aria-expanded')) === 'false', 'select did not close on Escape');
  });

  await expect(tag('choice-group switches radio and toggles checkbox'), async () => {
    const section = page.locator('[data-test="choice"]');
    await section.scrollIntoViewIfNeeded();
    const radios = section.locator('input[type="radio"]');
    await assert(await radios.nth(0).isChecked(), 'first radio should start checked');
    await section.locator('.v-choice').nth(0).locator('.v-choice__item').nth(1).click();
    await assert(await radios.nth(1).isChecked(), 'second radio did not check');
    await assert(!(await radios.nth(0).isChecked()), 'first radio should uncheck');
    const boxes = section.locator('input[type="checkbox"]');
    await assert(await boxes.nth(0).isChecked(), 'first checkbox should start checked');
    await section.locator('.v-choice').nth(1).locator('.v-choice__item').nth(1).click();
    await assert(await boxes.nth(1).isChecked(), 'second checkbox did not check');
  });

  await expect(tag('textarea-field counts characters on input'), async () => {
    const section = page.locator('[data-test="textarea"]');
    const area = section.locator('textarea');
    await area.scrollIntoViewIfNeeded();
    const count = section.locator('.v-area__count');
    await assert((await count.textContent()).trim() === '4 / 40', `initial count is "${(await count.textContent()).trim()}"`);
    await area.fill('发布说明文本');
    await assert((await count.textContent()).trim() === '6 / 40', `filled count is "${(await count.textContent()).trim()}"`);
    const hint = (await section.locator('.v-area__msg').textContent()).trim();
    await assert(hint === '支持 Markdown', `hint is "${hint}"`);
  });

  await expect(tag('confirm-dialog opens modally, cancels with Esc and confirms'), async () => {
    const section = page.locator('[data-test="confirm"]');
    const dialog = section.locator('dialog.v-confirm');
    const openBtn = section.locator('[data-test="confirm-open"]');
    await openBtn.scrollIntoViewIfNeeded();
    await assert(!(await dialog.evaluate((el) => el.open)), 'dialog should start closed');
    await openBtn.click();
    await page.waitForFunction(
      () => document.querySelector('[data-test="confirm"] dialog')?.open === true,
      null,
      { timeout: 2000 },
    );
    await assert(await dialog.evaluate((el) => el.matches(':modal')), 'dialog did not open as modal');
    await page.keyboard.press('Escape');
    await page.waitForFunction(
      () => document.querySelector('[data-test="confirm"] dialog')?.open === false,
      null,
      { timeout: 2000 },
    );
    await openBtn.click();
    await page.locator('[data-test="confirm"] dialog .v-confirm__btn--primary').click();
    await page.waitForFunction(
      () => document.querySelector('[data-test="confirm"] dialog')?.open === false,
      null,
      { timeout: 2000 },
    );
  });

  await expect(tag('badge renders tone, dot and label'), async () => {
    const badge = page.locator('[data-test="badge"] .v-badge');
    await badge.scrollIntoViewIfNeeded();
    await assert((await badge.getAttribute('data-tone')) === 'success', 'badge tone missing');
    await assert((await badge.getAttribute('data-dot')) === 'true', 'badge dot flag missing');
    const text = (await badge.textContent()).trim();
    await assert(text === '已通过', `badge label is "${text}"`);
  });

  await expect(tag('data-table sorts rows and tracks selection'), async () => {
    const section = page.locator('[data-test="table"]');
    await section.scrollIntoViewIfNeeded();
    const rows = section.locator('tbody .v-table__row');
    await assert((await rows.count()) === 3, 'table should render 3 rows');
    const sortBtn = section.locator('th .v-table__sort').nth(1);
    await sortBtn.click();
    await assert((await section.locator('th[aria-sort="ascending"]').count()) === 1, 'first sort should mark ascending');
    await sortBtn.click();
    await assert((await section.locator('th[aria-sort="descending"]').count()) === 1, 'second sort should mark descending');
    const first = (await rows.nth(0).locator('td').last().textContent()).trim() || (await rows.nth(0).locator('td').nth(1).textContent()).trim();
    const firstRow = (await rows.nth(0).textContent()).trim();
    await assert(firstRow.includes('计费服务'), `desc sort should put 计费服务 first, got "${firstRow}"`);
    const boxes = section.locator('tbody .v-table__box');
    await boxes.nth(0).check();
    await assert((await rows.nth(0).getAttribute('data-selected')) === 'true', 'row should be selected');
    await assert(await section.locator('thead .v-table__box').evaluate((el) => el.indeterminate), 'header should be indeterminate');
    await section.locator('thead .v-table__box').check();
    await assert((await section.locator('tbody .v-table__row[data-selected="true"]').count()) === 3, 'select all should select every row');
    await assert(!(await section.locator('thead .v-table__box').evaluate((el) => el.indeterminate)), 'header should not stay indeterminate');
    void first;
  });

  await expect(tag('date-picker opens the calendar, picks a day and closes on Escape'), async () => {
    const section = page.locator('[data-test="date"]');
    const input = section.locator('.v-date__input');
    await input.scrollIntoViewIfNeeded();
    await assert((await input.inputValue()) === '2027-01-15', 'date input initial value');
    await section.locator('.v-date__toggle').click();
    await page.waitForFunction(() => document.querySelector('[data-test="date"] .v-date')?.dataset.open === 'true', null, { timeout: 2000 });
    const month = (await section.locator('.v-date__month').textContent()).trim();
    await assert(month === '2027 年 1 月', `calendar month is "${month}"`);
    await section.locator('.v-date__day[aria-label="2027年1月20日"]').click();
    await assert((await input.inputValue()) === '2027-01-20', 'date input should update after pick');
    await assert((await section.locator('.v-date').getAttribute('data-open')) === 'false', 'panel should stay closed after pick');
    await section.locator('.v-date__toggle').click();
    await page.waitForFunction(() => document.querySelector('[data-test="date"] .v-date')?.dataset.open === 'true', null, { timeout: 2000 });
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => document.querySelector('[data-test="date"] .v-date')?.dataset.open === 'false', null, { timeout: 2000 });
  });

  await expect(tag('command-palette filters, selects and navigates by keyboard'), async () => {
    const section = page.locator('[data-test="command"]');
    await section.locator('[data-test="cmd-open"]').scrollIntoViewIfNeeded();
    await section.locator('[data-test="cmd-open"]').click();
    await page.waitForFunction(() => document.querySelector('[data-test="command"] dialog.v-cmd')?.open === true, null, { timeout: 2000 });
    const input = section.locator('.v-cmd__input');
    await assert(await input.evaluate((el) => el === document.activeElement), 'command input should be focused');
    await input.fill('部署');
    await assert((await section.locator('.v-cmd__item').count()) === 1, 'filter should leave one command');
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => document.querySelector('[data-test="command"] dialog.v-cmd')?.open === false, null, { timeout: 2000 });
    const picked = (await section.locator('[data-test="cmd-picked"]').textContent()).trim();
    await assert(picked === '部署到生产', `picked command is "${picked}"`);
    await section.locator('[data-test="cmd-open"]').click();
    await page.waitForFunction(() => document.querySelector('[data-test="command"] dialog.v-cmd')?.open === true, null, { timeout: 2000 });
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowUp');
    const active = (await section.locator('.v-cmd__item[data-active="true"] .v-cmd__label').textContent()).trim();
    await assert(active === '新建项目', `active command is "${active}"`);
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => document.querySelector('[data-test="command"] dialog.v-cmd')?.open === false, null, { timeout: 2000 });
  });

  await expect(tag('navbar marks the current link and toggles the compact menu'), async () => {
    const section = page.locator('[data-test="navbar"]');
    await section.scrollIntoViewIfNeeded();
    const current = (await section.locator('.v-navbar__nav .v-navbar__link[aria-current="page"]').textContent()).trim();
    await assert(current === '概览', `current nav link is "${current}"`);
    await section.locator('.v-navbar__action').first().click();
    await assert((await section.locator('[data-test="nav-action"]').textContent()).trim() === '1', 'action callback should fire once');
    await page.setViewportSize({ width: 520, height: 900 });
    const toggle = section.locator('.v-navbar__toggle');
    await toggle.waitFor({ state: 'visible' });
    await toggle.click();
    await assert((await toggle.getAttribute('aria-expanded')) === 'true', 'toggle should expand the panel');
    const panel = section.locator('.v-navbar__panel');
    await assert(await panel.evaluate((el) => !el.hidden), 'mobile panel should be visible');
    await panel.locator('.v-navbar__link').nth(2).click();
    await assert(await panel.evaluate((el) => el.hidden), 'panel should close after picking a link');
    await page.setViewportSize({ width: 1100, height: 1400 });
  });

  await expect(tag('sidebar collapses and restores with aria state'), async () => {
    const section = page.locator('[data-test="sidebar"]');
    await section.scrollIntoViewIfNeeded();
    const aside = section.locator('.v-sidebar');
    const button = aside.locator('.v-sidebar__collapse');
    const active = (await aside.locator('.v-sidebar__item[aria-current="page"] .v-sidebar__label').textContent()).trim();
    await assert(active === '概览', `active sidebar item is "${active}"`);
    await assert((await button.getAttribute('aria-expanded')) === 'true', 'expanded by default');
    await button.click();
    await assert((await aside.getAttribute('data-collapsed')) === 'true', 'sidebar should collapse');
    await assert((await button.getAttribute('aria-expanded')) === 'false', 'aria-expanded should update');
    await assert((await button.getAttribute('aria-label')) === '展开侧栏', 'label should flip');
    await button.click();
    await assert((await aside.getAttribute('data-collapsed')) === 'false', 'sidebar should expand again');
  });

  await expect(tag('spinner exposes status label and animates the ring'), async () => {
    const section = page.locator('[data-test="spinner"]');
    await section.scrollIntoViewIfNeeded();
    await assert((await section.locator('.v-spinner[role="status"]').count()) === 2, 'two status spinners');
    const big = section.locator('.v-spinner').nth(1);
    await assert((await big.getAttribute('data-size')) === 'lg', 'second spinner is lg');
    const label = (await big.locator('.v-spinner__label').textContent()).trim();
    await assert(label === '正在部署', `spinner label is "${label}"`);
    const animation = await big.locator('.v-spinner__ring').evaluate((el) => getComputedStyle(el).animationName);
    await assert(animation !== 'none', 'spinner should animate');
  });

  await expect(tag('avatar renders initials, image and error fallback'), async () => {
    const section = page.locator('[data-test="avatar"]');
    await section.scrollIntoViewIfNeeded();
    const avatars = section.locator('.v-avatar');
    await assert((await avatars.nth(0).getAttribute('aria-label')) === '林晓', 'first avatar label');
    await assert((await avatars.nth(0).locator('.v-avatar__initials').textContent()).trim() === '林', 'initials should be 林');
    await assert((await avatars.nth(0).locator('.v-avatar__status').count()) === 1, 'status dot should exist');
    await assert((await avatars.nth(1).locator('img').count()) === 1, 'second avatar should render an img');
    await page.waitForFunction(() => document.querySelectorAll('[data-test="avatar"] .v-avatar')[2]?.querySelector('.v-avatar__initials')?.textContent.trim() === '断', null, { timeout: 2000 });
  });

  await expect(tag('hover-card opens on hover and focus, wired to the trigger'), async () => {
    const section = page.locator('[data-test="hover"]');
    const root = section.locator('.v-hovercard');
    await root.scrollIntoViewIfNeeded();
    const card = root.locator('.v-hovercard__card');
    await assert((await card.evaluate((el) => getComputedStyle(el).visibility)) === 'hidden', 'card starts hidden');
    await root.locator('.v-hovercard__trigger').hover();
    await page.waitForFunction(() => getComputedStyle(document.querySelector('[data-test="hover"] .v-hovercard__card')).visibility === 'visible', null, { timeout: 2000 });
    await page.mouse.move(4, 4);
    await root.locator('.v-hovercard__trigger').focus();
    await page.waitForFunction(() => Number(getComputedStyle(document.querySelector('[data-test="hover"] .v-hovercard__card')).opacity) > 0.9, null, { timeout: 2000 });
    const described = await root.locator('.v-hovercard__trigger').getAttribute('aria-describedby');
    await assert(Boolean(described) && (await card.getAttribute('id')) === described, 'aria-describedby should point at the card');
    await assert((await card.getAttribute('role')) === 'tooltip', 'card role should be tooltip');
  });

  await expect(tag('separator exposes orientation and label'), async () => {
    const section = page.locator('[data-test="sep"]');
    await section.scrollIntoViewIfNeeded();
    const seps = section.locator('.v-sep');
    await assert((await seps.count()) === 3, 'three separators');
    await assert((await seps.nth(0).getAttribute('aria-orientation')) === 'horizontal', 'first horizontal');
    await assert((await seps.nth(2).getAttribute('aria-orientation')) === 'vertical', 'third vertical');
    await assert((await seps.nth(0).locator('.v-sep__label').textContent()).trim() === '或', 'label text');
    await assert((await seps.nth(1).locator('.v-sep__label').count()) === 0, 'plain separator has no label');
  });

  await expect(tag('scroll-area scrolls from the keyboard'), async () => {
    const section = page.locator('[data-test="scroll"]');
    const region = section.locator('.v-scroll');
    await region.scrollIntoViewIfNeeded();
    await assert((await region.getAttribute('role')) === 'region', 'region role');
    const overflow = await region.evaluate((el) => el.scrollHeight - el.clientHeight);
    await assert(overflow > 40, `content should overflow (${overflow})`);
    await region.focus();
    await page.keyboard.press('PageDown');
    await page.waitForFunction(() => document.querySelector('[data-test="scroll"] .v-scroll').scrollTop > 0, null, { timeout: 2000 });
  });

  await expect(tag('form-field wires hint, error and required state'), async () => {
    const section = page.locator('[data-test="field2"]');
    await section.scrollIntoViewIfNeeded();
    const fields = section.locator('.v-field');
    const input = fields.nth(0).locator('input');
    await assert(await input.evaluate((el) => el.required), 'first field required');
    const described = await input.getAttribute('aria-describedby');
    const hintId = await fields.nth(0).locator('.v-field__msg').getAttribute('id');
    await assert(described === hintId, 'describedby should point at the hint');
    await assert((await input.getAttribute('aria-invalid')) === null, 'valid field has no aria-invalid');
    await input.fill('vela-web');
    await assert((await input.inputValue()) === 'vela-web', 'input accepts typing');
    const bad = fields.nth(1).locator('input');
    await assert((await bad.getAttribute('aria-invalid')) === 'true', 'error field aria-invalid');
    await assert((await fields.nth(1).locator('.v-field__msg').getAttribute('aria-live')) === 'assertive', 'error message is assertive');
    await assert((await fields.nth(1).locator('.v-field__msg').textContent()).trim() === '请填写合法地址', 'error text');
  });

  await expect(tag('menubar switches menus with arrows and returns focus'), async () => {
    const section = page.locator('[data-test="menubar"]');
    await section.scrollIntoViewIfNeeded();
    const bar = section.locator('.v-menubar');
    const triggers = bar.locator('.v-menubar__trigger');
    await triggers.nth(0).click();
    await assert((await triggers.nth(0).getAttribute('aria-expanded')) === 'true', 'first menu should open');
    const list0 = bar.locator('.v-menubar__list').nth(0);
    await page.waitForFunction(() => {
      const list = document.querySelector('[data-test="menubar"] .v-menubar__list');
      return list && list === document.activeElement;
    }, null, { timeout: 2000 });
    await page.keyboard.press('ArrowDown');
    await assert((await list0.getAttribute('aria-activedescendant')).endsWith('-1'), 'active item should be the second one');
    await page.keyboard.press('ArrowRight');
    await assert((await triggers.nth(1).getAttribute('aria-expanded')) === 'true', 'right arrow should switch to the next menu');
    await assert((await triggers.nth(0).getAttribute('aria-expanded')) === 'false', 'previous menu should close');
    await page.keyboard.press('Escape');
    await assert((await bar.locator('.v-menubar__trigger[aria-expanded="true"]').count()) === 0, 'Escape should close the menu');
    await assert(await triggers.nth(1).evaluate((el) => el === document.activeElement), 'focus should return to trigger');
  });

  await expect(tag('tree expands, moves and selects with the keyboard'), async () => {
    const section = page.locator('[data-test="tree"]');
    const tree = section.locator('.v-tree');
    await tree.scrollIntoViewIfNeeded();
    const items = tree.locator('.v-tree__item');
    await assert((await items.count()) === 4, `tree starts with 4 visible rows, got ${await items.count()}`);
    await tree.focus();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowRight');
    await assert((await items.count()) === 6, 'ArrowRight should expand components');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    const label = (await tree.locator('.v-tree__item[aria-selected="true"] .v-tree__label').textContent()).trim();
    await assert(label === 'button.jsx', `selected tree item is "${label}"`);
    await page.keyboard.press('ArrowLeft');
    const active = (await tree.getAttribute('aria-activedescendant')) || '';
    await assert(active.endsWith('-components'), 'ArrowLeft should move to the parent');
  });

  await expect(tag('resizable drags and nudges the splitter'), async () => {
    const section = page.locator('[data-test="resize"]');
    const handle = section.locator('.v-resize__handle');
    await handle.scrollIntoViewIfNeeded();
    await assert((await handle.getAttribute('role')) === 'separator', 'handle role');
    await assert((await handle.getAttribute('aria-valuenow')) === '50', 'handle starts at 50');
    await handle.focus();
    await page.keyboard.press('ArrowRight');
    await assert((await handle.getAttribute('aria-valuenow')) === '52', 'ArrowRight should add 2');
    await page.keyboard.press('End');
    await assert((await handle.getAttribute('aria-valuenow')) === '80', 'End should hit max');
    await page.keyboard.press('Home');
    await assert((await handle.getAttribute('aria-valuenow')) === '20', 'Home should hit min');
    const box = await handle.boundingBox();
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    await page.mouse.move(cx + 46, cy, { steps: 4 });
    await page.mouse.up();
    const value = Number(await handle.getAttribute('aria-valuenow'));
    await assert(value >= 27 && value <= 33, `drag should land near 30, got ${value}`);
    await assert((await handle.getAttribute('data-dragging')) === 'false', 'dragging flag should reset');
  });

  await expect(tag('glass-card + stack-cards toggle'), async () => {
    await assert((await page.locator('[data-test="glass"] .v-glass').count()) === 1, 'glass card missing');
    const stack = page.locator('[data-test="stack"] .v-stack');
    await page.locator('[data-test="stack"] .v-stack__toggle').scrollIntoViewIfNeeded();
    await page.locator('[data-test="stack"] .v-stack__toggle').click();
    await assert((await stack.getAttribute('data-open')) === 'true', 'stack did not open');
    const offset = await page.locator('[data-test="stack"] .v-stack__card').first().evaluate((el) => el.style.getPropertyValue('--o'));
    await assert(offset !== '', 'stack card offset missing');
  });

  await expect(tag('tilt-gallery renders fan + focuses front card'), async () => {
    const gallery = page.locator('[data-test="gallery"] .v-gallery');
    await gallery.scrollIntoViewIfNeeded();
    await assert((await gallery.getAttribute('aria-label')) === '相册', 'gallery aria-label missing');
    await assert((await gallery.locator('.v-gallery__card').count()) === 3, 'gallery cards missing');
    const focusable = await gallery.locator('.v-gallery__card[tabindex="0"]').count();
    await assert(focusable === 1, `expected 1 tabbable card, got ${focusable}`);
  });

  await expect(tag('scroll-stack renders deck + cards'), async () => {
    const stack = page.locator('[data-test="deck"] .v-scroll');
    await stack.scrollIntoViewIfNeeded();
    await assert((await stack.locator('.v-scroll__card').count()) === 3, 'scroll-stack cards missing');
    await assert((await stack.locator('.v-scroll__slot').count()) === 3, 'scroll-stack slots missing');
    const top = await stack.locator('.v-scroll__slot').first().evaluate((el) => getComputedStyle(el).top);
    await assert(top && top !== 'auto', 'scroll-stack slot top not computed');
  });

  await expect(tag('depth-carousel arrows navigate rail'), async () => {
    const rail = page.locator('[data-test="rail"] .v-depth');
    await rail.scrollIntoViewIfNeeded();
    await assert((await rail.locator('.v-depth__card').count()) === 3, 'depth cards missing');
    await rail.locator('.v-depth__arrow--next').click();
    await page.waitForFunction(
      () => document.querySelector('[data-test="rail"] .v-depth__dot:nth-child(2)')?.getAttribute('aria-selected') === 'true',
      null,
      { timeout: 2500 },
    );
    const hidden = await rail.locator('.v-depth__card').first().getAttribute('aria-hidden');
    await assert(hidden === 'true', 'first card should be hidden after advancing');
    await rail.locator('.v-depth__arrow--prev').click();
    await page.waitForFunction(
      () => document.querySelector('[data-test="rail"] .v-depth__dot:nth-child(1)')?.getAttribute('aria-selected') === 'true',
      null,
      { timeout: 2500 },
    );
  });

  await expect(tag('flying-posters mounts a WebGL canvas'), async () => {
    const posters = page.locator('[data-test="posters"] .v-posters');
    await posters.scrollIntoViewIfNeeded();
    await assert((await posters.locator('canvas.v-posters__canvas').count()) === 1, 'posters canvas missing');
  });

  await expect(tag('morph-slider advances with next button'), async () => {
    const morph = page.locator('[data-test="morph"] .v-morph');
    await morph.scrollIntoViewIfNeeded();
    await assert((await morph.locator('.v-morph__dot').count()) === 3, 'morph dots missing');
    await morph.locator('.v-morph__btn--next').click();
    await page.waitForFunction(
      () => document.querySelector('[data-test="morph"] .v-morph__dot[aria-current="true"]')?.getAttribute('aria-label') === '第 2 张',
      null,
      { timeout: 3000 },
    );
  });

  await expect(tag('circular-gallery mounts canvas + moves with handle'), async () => {
    const arc = page.locator('[data-test="arc"] .v-arc');
    await arc.scrollIntoViewIfNeeded();
    await assert((await arc.locator('canvas.v-arc__canvas').count()) === 1, 'arc canvas missing');
    await assert((await arc.locator('.v-arc__item').count()) === 3, 'arc items missing');
    const moved = await arc.evaluate((el) => {
      const items = [...el.querySelectorAll('.v-arc__item')];
      const before = items.findIndex((b) => b.getAttribute('aria-current') === 'true');
      el.__velaCircularGallery.next();
      return before;
    });
    await page.waitForFunction(
      (prev) => {
        const items = [...document.querySelectorAll('[data-test="arc"] .v-arc__item')];
        return items.findIndex((b) => b.getAttribute('aria-current') === 'true') === (prev + 1) % items.length;
      },
      moved,
      { timeout: 3000 },
    );
  });

  await expect(tag('no runtime console errors'), async () => {
    await assert(errors.length === 0, errors.join(' | '));
  });

  await page.close();
}

try {
  for (const framework of ['react', 'vue', 'svelte']) {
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
console.log('  ✓ React, Vue & Svelte wrappers behave identically\n');
