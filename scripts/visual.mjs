#!/usr/bin/env node
// Visual regression for component demos + block demos × 3 modes (light / dark / reduced-motion).
// Zero framework runner: Playwright-core + pixelmatch. Baselines live in tests/visual/.
//
//   npm run visual            compare against baselines
//   npm run visual:update     regenerate baselines
//   node scripts/visual.mjs --only toggle-switch --mode dark
//   node scripts/visual.mjs --blocks --update   refresh only the block baselines
import { chromium } from 'playwright-core';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DEMOS = join(ROOT, 'apps', 'docs', 'demos');
const BLOCK_DEMOS = join(ROOT, 'apps', 'docs', 'demos', 'blocks');
const BASELINES = join(ROOT, 'tests', 'visual');
const VIEWPORT = { width: 900, height: 520 };
const MODES = ['light', 'dark', 'rm'];
const DIFF_THRESHOLD = 0.15; // per-pixel color distance tolerance (pixelmatch)
const MAX_DIFF_RATIO = 0.002; // 0.2% of pixels may differ (font rasterisation etc.)

const args = process.argv.slice(2);
const flag = (name) => {
  const index = args.indexOf(`--${name}`);
  if (index === -1) return null;
  const next = args[index + 1];
  return !next || next.startsWith('--') ? true : next;
};
const update = Boolean(flag('update'));
const only = flag('only');
const onlyMode = flag('mode');
const blocksOnly = Boolean(flag('blocks'));

if (!existsSync(DEMOS)) {
  console.error('[visual] apps/docs/demos missing — run `npm run build` first.');
  process.exit(1);
}
mkdirSync(BASELINES, { recursive: true });

const collect = (dir, prefix = '') =>
  existsSync(dir)
    ? readdirSync(dir)
        .filter((file) => file.endsWith('.html'))
        .map((file) => ({ slug: `${prefix}${file.replace(/\.html$/, '')}`, dir, file }))
    : [];

const targets = [
  ...(blocksOnly ? [] : collect(DEMOS)),
  ...collect(BLOCK_DEMOS, 'block-'),
]
  .filter((t) => !only || t.slug === only || t.slug === `block-${only}`)
  .sort((a, b) => a.slug.localeCompare(b.slug));
const modes = MODES.filter((mode) => !onlyMode || mode === onlyMode);

if (!targets.length) {
  console.error(`[visual] no demos matched${only ? ` --only ${only}` : ''}.`);
  process.exit(1);
}

/** Freeze infinite animations at a fixed time so shimmer/aurora frames are comparable. */
async function freeze(page) {
  await page.evaluate(() => {
    for (const animation of document.getAnimations()) {
      const timing = animation.effect?.getTiming?.();
      if (timing && timing.iterations === Infinity) {
        animation.pause();
        animation.currentTime = 600;
      }
    }
  });
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => resolve())));
}

/**
 * Lock every glyph to a font that exists in both the baseline environment and CI.
 * Without this, `system-ui` resolves to SF Pro on macOS, Noto Sans in some Linux images and
 * DejaVu Sans on bare runners — same copy, three different text widths — and the pixel diff
 * measures fontconfig instead of our CSS. Test-only: compiled components are untouched.
 */
const FONT_LOCK = `
  body, body * { font-family: 'Noto Sans CJK SC', sans-serif !important; }
  body .demo-note { font-family: 'Noto Sans Mono CJK SC', monospace !important; }
`;

async function capture(browser, target, mode) {
  const theme = mode === 'light' ? 'light' : 'dark';
  const page = await browser.newPage({
    viewport: VIEWPORT,
    deviceScaleFactor: 1,
    reducedMotion: mode === 'rm' ? 'reduce' : 'no-preference',
  });
  await page.goto(`${pathToFileURL(join(target.dir, target.file)).href}?theme=${theme}`, { waitUntil: 'load' });
  await page.addStyleTag({ content: FONT_LOCK });
  // Let finite entry animations (max 620ms, stagger included) settle.
  await page.waitForTimeout(mode === 'rm' ? 250 : 1300);
  if (mode !== 'rm') await freeze(page);
  const buffer = await page.screenshot({ type: 'png' });
  await page.close();
  return buffer;
}

function compare(expected, actual) {
  const a = PNG.sync.read(expected);
  const b = PNG.sync.read(actual);
  if (a.width !== b.width || a.height !== b.height) {
    return { error: `size ${b.width}×${b.height} ≠ baseline ${a.width}×${a.height}` };
  }
  const diff = new PNG({ width: a.width, height: a.height });
  const changed = pixelmatch(a.data, b.data, diff.data, a.width, a.height, { threshold: DIFF_THRESHOLD });
  return { changed, total: a.width * a.height, ratio: changed / (a.width * a.height), diff };
}

// Render with the Chromium build bundled by playwright-core (pinned in package-lock) so a local
// run and CI use byte-identical binaries. CHROME_PATH is an explicit escape hatch; a system
// Chrome is only a noisy last resort when the bundled browser was never downloaded.
const bundledBrowser = chromium.executablePath();
const systemBrowser = ['/usr/bin/google-chrome', '/usr/bin/chromium'].find((candidate) => existsSync(candidate));
const executablePath = process.env.CHROME_PATH || (existsSync(bundledBrowser) ? undefined : systemBrowser);
if (!process.env.CHROME_PATH && !existsSync(bundledBrowser) && systemBrowser) {
  console.warn(`[visual] bundled Chromium missing — falling back to ${systemBrowser}. Pixel diffs may not match CI; run \`npx playwright-core install chromium\`.`);
}
const browser = await chromium.launch({
  ...(executablePath ? { executablePath } : {}),
  args: ['--no-sandbox', '--force-color-profile=srgb', '--disable-lcd-text'],
});

const rows = [];
let failures = 0;

try {
  for (const target of targets) {
    for (const mode of modes) {
      const file = join(BASELINES, `${target.slug}-${mode}.png`);
      const actual = await capture(browser, target, mode);
      if (update || !existsSync(file)) {
        writeFileSync(file, actual);
        rows.push({ slug: target.slug, mode, status: update ? 'saved' : 'new', detail: update ? '' : 'baseline created — review & commit it' });
        continue;
      }
      const result = compare(readFileSync(file), actual);
      if (result.error) {
        failures += 1;
        rows.push({ slug: target.slug, mode, status: 'FAIL', detail: result.error });
        continue;
      }
      const pct = (result.ratio * 100).toFixed(3);
      if (result.ratio > MAX_DIFF_RATIO) {
        failures += 1;
        const diffFile = join(BASELINES, 'diffs', `${target.slug}-${mode}.diff.png`);
        mkdirSync(dirname(diffFile), { recursive: true });
        writeFileSync(diffFile, PNG.sync.write(result.diff));
        rows.push({ slug: target.slug, mode, status: 'FAIL', detail: `${result.changed} px (${pct}%) → ${diffFile.slice(ROOT.length + 1)}` });
      } else {
        rows.push({ slug: target.slug, mode, status: 'ok', detail: `${result.changed} px (${pct}%)` });
      }
    }
  }
} finally {
  await browser.close();
}

const pad = (value, width) => String(value).padEnd(width);
console.log(`\nVela UI · visual regression (${targets.length} × ${modes.length}, ${VIEWPORT.width}×${VIEWPORT.height})\n`);
console.log(`  ${pad('component', 18)} ${pad('mode', 6)} ${pad('status', 7)} diff`);
console.log(`  ${'-'.repeat(64)}`);
for (const row of rows) {
  console.log(`  ${pad(row.slug, 18)} ${pad(row.mode, 6)} ${pad(row.status, 7)} ${row.detail}`);
}

if (update) {
  console.log('\n  baselines updated: tests/visual/*.png\n');
  process.exit(0);
}

if (failures) {
  console.error(`\n✗ ${failures} visual difference(s) over ${(MAX_DIFF_RATIO * 100).toFixed(1)}% threshold.`);
  console.error('  Inspect tests/visual/diffs/*.png, or run `npm run visual:update` if the change is intentional.\n');
  process.exit(1);
}
console.log('\n✓ all screenshots match baselines\n');
