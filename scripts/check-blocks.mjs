#!/usr/bin/env node
// L2 block quality gates — runs locally and in CI (`npm run check:blocks`).
// Gates: metadata · component whitelist · token compliance · namespace isolation ·
//        reduced-motion guard · size budget · JS safety · built artifacts.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { gzipSync } from 'node:zlib';
import { Script } from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BLOCKS = join(ROOT, 'blocks');
const REG = join(ROOT, 'registry');
const DOCS = join(ROOT, 'apps', 'docs');
const CONSTRAINTS = JSON.parse(readFileSync(join(ROOT, 'constraints.json'), 'utf8'));
const BUDGET = CONSTRAINTS.budgets.block;

const errors = [];
const rows = [];
const fail = (slug, message) => errors.push(`[${slug}] ${message}`);

/** Extract the body of @media (prefers-reduced-motion: reduce) by brace matching. */
function reducedMotionBlock(css) {
  const match = css.match(/@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{/);
  if (!match) return '';
  let depth = 1;
  let i = match.index + match[0].length;
  while (i < css.length && depth > 0) {
    if (css[i] === '{') depth += 1;
    else if (css[i] === '}') depth -= 1;
    i += 1;
  }
  return css.slice(match.index + match[0].length, i - 1);
}

/** Strip comments and the reduced-motion media block so literals there are allowed. */
function stripAllowed(css) {
  let out = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const re = /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{/g;
  let match;
  while ((match = re.exec(out))) {
    let depth = 1;
    let i = re.lastIndex;
    while (i < out.length && depth > 0) {
      if (out[i] === '{') depth += 1;
      else if (out[i] === '}') depth -= 1;
      i += 1;
    }
    out = out.slice(0, match.index) + out.slice(i);
    re.lastIndex = match.index;
  }
  return out;
}

/* Registry components are the only building material a block may use. */
const registry = new Map();
if (existsSync(REG)) {
  for (const entry of readdirSync(REG, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name.startsWith('_')) continue;
    const cssPath = join(REG, entry.name, `${entry.name}.css`);
    const metaPath = join(REG, entry.name, 'meta.json');
    if (!existsSync(cssPath) || !existsSync(metaPath)) continue;
    const css = readFileSync(cssPath, 'utf8');
    registry.set(entry.name, {
      classes: new Set([...css.matchAll(/\.(v-[\w-]+)/g)].map((m) => m[1])),
    });
  }
}

const presetCatalogPath = join(ROOT, 'packages', 'tokens', 'dist', 'presets', 'index.json');
const presetCatalog = existsSync(presetCatalogPath) ? JSON.parse(readFileSync(presetCatalogPath, 'utf8')) : null;

const blockNames = existsSync(BLOCKS)
  ? readdirSync(BLOCKS, { withFileTypes: true })
      .filter((d) => d.isDirectory() && !d.name.startsWith('_'))
      .map((d) => d.name)
      .sort()
  : [];

if (!blockNames.length) {
  console.error('✗ [blocks] no blocks found under blocks/');
  process.exit(1);
}

for (const slug of blockNames) {
  const base = join(BLOCKS, slug);
  for (const file of ['meta.json', 'block.html', 'block.css']) {
    if (!existsSync(join(base, file))) fail(slug, `missing file ${file}`);
  }
  if (['meta.json', 'block.html', 'block.css'].some((f) => !existsSync(join(base, f)))) continue;

  const meta = JSON.parse(readFileSync(join(base, 'meta.json'), 'utf8'));
  const html = readFileSync(join(base, 'block.html'), 'utf8');
  const css = readFileSync(join(base, 'block.css'), 'utf8');
  const jsPath = join(base, 'block.js');
  const hasJs = existsSync(jsPath);
  const js = hasJs ? readFileSync(jsPath, 'utf8') : '';

  /* 1 — metadata */
  for (const key of ['name', 'title', 'titleZh', 'description', 'descriptionEn', 'a11y']) {
    if (!meta[key] || String(meta[key]).trim().length < 2) fail(slug, `meta.${key} is required`);
  }
  if (meta.name !== slug) fail(slug, `meta.name "${meta.name}" must equal directory name "${slug}"`);
  const uses = Array.isArray(meta.uses) ? meta.uses : [];
  if (!uses.length) fail(slug, 'meta.uses must list at least one registry component');
  if (new Set(uses).size !== uses.length) fail(slug, 'meta.uses contains duplicates');
  for (const used of uses) {
    if (!registry.has(used)) fail(slug, `meta.uses "${used}" is not a registry component`);
    if (used === slug) fail(slug, 'meta.uses must not reference the block itself');
  }
  if (meta.presets && presetCatalog) {
    for (const kind of ['color', 'accent', 'motion']) {
      const value = meta.presets[kind];
      if (value === undefined) continue;
      const ids = (presetCatalog[kind] || []).map((p) => p.id);
      if (!ids.includes(value)) fail(slug, `meta.presets.${kind} "${value}" is not a listed preset`);
    }
  }

  /* 2 — markup: landmark, accessible name, whitelisted classes, accessible controls */
  if (!/<(section|article|main|nav)\b/.test(html)) {
    fail(slug, 'block.html needs a landmark element (section/article/main/nav)');
  }
  if (!/aria-labelledby=|aria-label=/.test(html)) {
    fail(slug, 'block.html landmark needs aria-label or aria-labelledby');
  }
  if (!html.includes(`data-block="${slug}"`)) fail(slug, `block.html root must carry data-block="${slug}"`);
  if (/<script\b|<style\b/i.test(html)) fail(slug, 'block.html must not contain <script> or <style>');
  if (/\sstyle\s*=\s*["']/i.test(html)) fail(slug, 'block.html must not use inline style="…" — put layout in block.css');

  const usedClasses = new Set();
  for (const m of html.matchAll(/class="([^"]+)"/g)) {
    for (const cls of m[1].trim().split(/\s+/).filter(Boolean)) usedClasses.add(cls);
  }
  const ownPrefix = `vb-${slug}`;
  const allowedFromComponents = new Set();
  for (const used of uses) {
    const info = registry.get(used);
    if (info) for (const cls of info.classes) allowedFromComponents.add(cls);
  }
  for (const cls of usedClasses) {
    if (cls === 'v-block' || cls === ownPrefix || cls.startsWith(`${ownPrefix}__`) || cls.startsWith(`${ownPrefix}--`)) continue;
    if (cls.startsWith('is-')) continue;
    if (!allowedFromComponents.has(cls)) {
      fail(slug, `class "${cls}" is neither own namespace (${ownPrefix}__*) nor from a component in meta.uses`);
    }
  }
  for (const used of uses) {
    const info = registry.get(used);
    if (!info) continue;
    if (![...info.classes].some((cls) => usedClasses.has(cls))) {
      fail(slug, `meta.uses lists "${used}" but block.html never uses any of its classes`);
    }
  }
  for (const m of html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/gi)) {
    const text = m[2].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    if (!text && !/aria-label=|aria-labelledby=/.test(m[1])) {
      fail(slug, 'a button has neither visible text nor aria-label');
    }
  }

  /* 3 — layout CSS: tokens only, own namespace, reduced-motion guard, budget */
  const stripped = stripAllowed(css);
  const rawDurations = stripped.match(/(?<![\w-])\d+(?:\.\d+)?m?s\b/g);
  if (rawDurations) {
    fail(slug, `block.css has raw duration literal(s) ${[...new Set(rawDurations)].join(', ')} — use --v-dur-* / --v-stagger`);
  }
  if (/cubic-bezier\(/.test(stripped)) fail(slug, 'block.css has raw cubic-bezier() — use --v-ease-* tokens');
  if (!/var\(--v-[\w-]+/.test(css)) fail(slug, 'block.css does not reference any --v-* token');
  const rawColors = stripped.match(/#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(/gi);
  if (rawColors) {
    fail(slug, `block.css has raw color literal(s) ${[...new Set(rawColors)].join(', ')} — use --v-* tokens`);
  }
  const colorDecl =
    /(?:^|[;{])\s*(color|background(?:-color|-image)?|border(?:-(?:top|right|bottom|left|color))?|outline-color|fill|stroke|box-shadow)\s*:\s*([^;}]+)/gi;
  const namedColor =
    /\b(red|blue|green|black|white|gray|grey|orange|yellow|purple|pink|cyan|magenta|lime|teal|navy|olive|maroon|silver|gold|indigo|violet|coral|crimson|tomato|salmon|khaki|plum|orchid|tan|beige|ivory|brown|chocolate|rebeccapurple)\b/i;
  for (const m of stripped.matchAll(colorDecl)) {
    const value = m[2].trim();
    if (/var\(--v-|color-mix\(|transparent|currentColor|inherit|none/i.test(value)) continue;
    if (namedColor.test(value)) fail(slug, `block.css uses named color "${m[1].trim()}: ${value}" — use --v-* tokens`);
  }
  const cssClasses = [...new Set([...stripped.matchAll(/\.([A-Za-z_][\w-]*)/g)].map((m) => m[1]))];
  for (const cls of cssClasses) {
    if (cls === 'v-block' || cls === ownPrefix || cls.startsWith(`${ownPrefix}__`) || cls.startsWith(`${ownPrefix}--`)) continue;
    fail(slug, `block.css defines .${cls} outside its own namespace (.v-block / .${ownPrefix}__*)`);
  }
  const rmBlock = reducedMotionBlock(css.replace(/\/\*[\s\S]*?\*\//g, ''));
  if (!rmBlock) fail(slug, 'block.css missing @media (prefers-reduced-motion: reduce) guard');
  else if (!/(1ms|animation:\s*none|transition:\s*none)/.test(rmBlock)) {
    fail(slug, 'block.css reduced-motion guard does not disable motion (expected 1ms, animation: none or transition: none)');
  }
  const cssGzip = gzipSync(Buffer.from(css, 'utf8')).length;
  if (cssGzip > BUDGET.cssGzip) fail(slug, `block.css gzip ${cssGzip}B exceeds budget ${BUDGET.cssGzip}B`);

  /* 4 — enhancement JS (optional) */
  let jsGzip = 0;
  if (hasJs) {
    try {
      new Script(js, { filename: `${slug}/block.js` });
    } catch (error) {
      fail(slug, `block.js syntax error: ${error.message}`);
    }
    jsGzip = gzipSync(Buffer.from(js, 'utf8')).length;
    if (jsGzip > BUDGET.jsGzip) fail(slug, `block.js gzip ${jsGzip}B exceeds budget ${BUDGET.jsGzip}B`);
    if (/^\s*import\s|\brequire\(/m.test(js)) fail(slug, 'block.js must stay dependency-free (no import/require)');
    if (/#[0-9a-f]{3,8}\b/i.test(js)) fail(slug, 'block.js contains a raw hex color — keep colors in CSS tokens');
    const rawTimers = [...js.matchAll(/(?:setTimeout|setInterval)\([^,]+,\s*(\d+(?:\.\d+)?)\s*\)/g)]
      .map((m) => Number(m[1]))
      .filter((n) => n >= 100);
    if (rawTimers.length) {
      fail(slug, `block.js raw timer duration(s) ${rawTimers.join(', ')} — read --v-dur-* via getComputedStyle`);
    }
    const addsMotion = /createElement|--mx|--x|animate\(/.test(js);
    if (addsMotion && !/prefers-reduced-motion/.test(js)) {
      fail(slug, 'block.js must consult prefers-reduced-motion before adding motion');
    }
  }

  /* 5 — built artifacts */
  const demoDir = join(DOCS, 'demos', 'blocks');
  const demoFile = join(demoDir, `${slug}.html`);
  if (!existsSync(demoFile)) {
    fail(slug, `built demo missing: apps/docs/demos/blocks/${slug}.html — run npm run build`);
  } else {
    const demo = readFileSync(demoFile, 'utf8');
    for (const need of ['./vela-tokens.css', './demo.css', './bridge.js', `./${slug}.css`]) {
      if (!demo.includes(need)) fail(slug, `built demo does not reference ${need}`);
    }
    for (const used of uses) {
      if (!demo.includes(`./${used}.css`)) fail(slug, `built demo does not link used component css ./${used}.css`);
    }
    if (hasJs && !demo.includes(`./${slug}.js`)) fail(slug, `built demo does not load ./${slug}.js`);
    if (!demo.includes(`data-block="${slug}"`)) fail(slug, 'built demo is missing the block markup');
    if (!existsSync(join(demoDir, `${slug}.css`))) fail(slug, `built demo asset missing: demos/blocks/${slug}.css`);
    if (hasJs && !existsSync(join(demoDir, `${slug}.js`))) fail(slug, `built demo asset missing: demos/blocks/${slug}.js`);
  }

  const regFile = join(DOCS, 'r', 'blocks', `${slug}.json`);
  if (!existsSync(regFile)) {
    fail(slug, `built registry item missing: apps/docs/r/blocks/${slug}.json — run npm run build`);
  } else {
    const item = JSON.parse(readFileSync(regFile, 'utf8'));
    if (item.type !== 'registry:block') fail(slug, `registry item type must be "registry:block", got "${item.type}"`);
    const deps = item.registryDependencies || [];
    for (const used of uses) {
      if (!deps.some((dep) => String(dep).endsWith(`/r/${used}.json`))) {
        fail(slug, `registryDependencies missing "${used}"`);
      }
    }
    const expected = [
      { target: `vela/blocks/${slug}/${slug}.html`, content: html },
      { target: `vela/blocks/${slug}/${slug}.css`, content: css },
    ];
    if (hasJs) expected.push({ target: `vela/blocks/${slug}/${slug}.js`, content: js });
    const files = item.files || [];
    for (const want of expected) {
      const file = files.find((f) => f.target === want.target);
      if (!file) fail(slug, `registry item files missing target ${want.target}`);
      else if (String(file.content).trim() !== want.content.trim()) {
        fail(slug, `registry content out of date for ${want.target} — run npm run build`);
      }
    }
  }

  if (!existsSync(join(DOCS, 'blocks', `${slug}.html`))) {
    fail(slug, `built detail page missing: apps/docs/blocks/${slug}.html — run npm run build`);
  }

  rows.push({
    slug,
    uses: uses.length,
    cssGzip,
    jsGzip,
    js: hasJs,
    tokens: new Set([...css.matchAll(/var\((--v-[\w-]+)/g)].map((m) => m[1])).size,
  });
}

/* block index + gallery */
const indexFile = join(DOCS, 'r', 'blocks', 'index.json');
if (!existsSync(indexFile)) {
  fail('blocks', 'apps/docs/r/blocks/index.json missing — run npm run build');
} else {
  const index = JSON.parse(readFileSync(indexFile, 'utf8'));
  if (index.count !== blockNames.length) {
    fail('blocks', `blocks index count ${index.count} ≠ ${blockNames.length} blocks on disk`);
  }
  const listed = (index.items || []).map((item) => item.name).sort();
  if (listed.join(',') !== blockNames.join(',')) {
    fail('blocks', `blocks index items (${listed.join(', ')}) do not match blocks/ (${blockNames.join(', ')})`);
  }
}
if (!existsSync(join(DOCS, 'blocks.html'))) {
  fail('blocks', 'apps/docs/blocks.html gallery missing — run npm run build');
} else {
  const gallery = readFileSync(join(DOCS, 'blocks.html'), 'utf8');
  for (const slug of blockNames) {
    if (!gallery.includes(slug)) fail('blocks', `blocks.html gallery does not mention ${slug}`);
  }
}

/* report */
const pad = (s, n) => String(s).padEnd(n);
console.log(`\nVela UI · block gates (${blockNames.length} blocks)\n`);
console.log(`  ${pad('block', 18)} ${pad('uses', 6)} ${pad('css', 9)} ${pad('js', 9)} tokens`);
console.log(`  ${'-'.repeat(56)}`);
for (const r of rows) {
  console.log(
    `  ${pad(r.slug, 18)} ${pad(r.uses, 6)} ${pad(r.cssGzip + ' B', 9)} ${pad(r.js ? r.jsGzip + ' B' : '—', 9)} ${r.tokens}`,
  );
}
console.log(`\n  budgets: layout CSS ≤ ${BUDGET.cssGzip} B gzip · enhancement JS ≤ ${BUDGET.jsGzip} B gzip`);

if (errors.length) {
  console.error(`\n✗ ${errors.length} block gate(s) failed:`);
  errors.forEach((e) => console.error(`  - ${e}`));
  process.exit(1);
}

console.log('\n✓ block gates passed\n');
