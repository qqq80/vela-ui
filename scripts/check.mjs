#!/usr/bin/env node
// Vela UI quality gates — runs locally and in CI (`npm run check`).
// Gates: metadata · token compliance · reduced-motion guard · focus visibility · size budget · demo sanity · built artifacts.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const REG = join(ROOT, 'registry');
const DOCS = join(ROOT, 'apps', 'docs');
const CATEGORIES = ['micro', 'text', 'overlay', 'surface'];
const BUDGET = { cssGzip: 1536, jsxGzip: 1536 };

const errors = [];
const warnings = [];
const rows = [];

function fail(slug, message) {
  errors.push(`[${slug}] ${message}`);
}

/** Strip comments and the reduced-motion media block so literals there are allowed. */
function stripAllowed(css) {
  let out = css.replace(/\/\*[\s\S]*?\*\//g, '');
  out = out.replace(/@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{[\s\S]*?\n\}/g, '');
  return out;
}

const slugs = readdirSync(REG, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith('_'))
  .map((d) => d.name)
  .sort();

for (const slug of slugs) {
  const base = join(REG, slug);
  const need = ['meta.json', `${slug}.css`, `${slug}.jsx`, 'demo.html'];
  for (const file of need) {
    if (!existsSync(join(base, file))) {
      fail(slug, `missing file ${file}`);
    }
  }
  if (need.some((f) => !existsSync(join(base, f)))) continue;

  const meta = JSON.parse(readFileSync(join(base, 'meta.json'), 'utf8'));
  const css = readFileSync(join(base, `${slug}.css`), 'utf8');
  const jsx = readFileSync(join(base, `${slug}.jsx`), 'utf8');
  const demo = readFileSync(join(base, 'demo.html'), 'utf8');

  /* 1 — metadata */
  for (const key of ['name', 'title', 'titleZh', 'description', 'descriptionEn', 'category', 'a11y']) {
    if (!meta[key] || String(meta[key]).trim().length < 2) fail(slug, `meta.${key} is required`);
  }
  if (meta.name !== slug) fail(slug, `meta.name "${meta.name}" must equal directory name "${slug}"`);
  if (!CATEGORIES.includes(meta.category)) fail(slug, `meta.category "${meta.category}" is not one of ${CATEGORIES.join(', ')}`);
  if (!Array.isArray(meta.variants) || meta.variants.length === 0) fail(slug, 'meta.variants must be a non-empty array');
  if (!Array.isArray(meta.deps)) fail(slug, 'meta.deps must be an array (use [] for none)');

  /* 2 — token compliance */
  const stripped = stripAllowed(css);
  const rawDuration = stripped.match(/(?<![\w-])\d+(?:\.\d+)?m?s\b/g);
  if (rawDuration) fail(slug, `raw duration literal(s) ${[...new Set(rawDuration)].join(', ')} — use --v-dur-* / --v-stagger tokens`);
  if (/cubic-bezier\(/.test(stripped)) fail(slug, 'raw cubic-bezier() — use --v-ease-* tokens');
  if (/var\(--v-[\w-]+/.test(css) === false) fail(slug, 'CSS does not reference any --v-* token');

  /* 3 — reduced-motion guard */
  if (!/prefers-reduced-motion:\s*reduce/.test(css)) fail(slug, 'missing @media (prefers-reduced-motion: reduce) guard');

  /* 4 — focus visibility (no outline: none without a visible focus substitute) */
  const interactive = /cursor:\s*pointer/.test(css);
  const hasFocus = /:(focus-visible|focus-within)/.test(css);
  if (/outline:\s*none/.test(stripped) && !hasFocus) {
    fail(slug, 'outline: none without a :focus-visible / :focus-within substitute');
  }
  if (interactive && !hasFocus) fail(slug, 'interactive component has no :focus-visible / :focus-within style');

  /* 5 — size budgets */
  const cssGzip = gzipSync(Buffer.from(css, 'utf8')).length;
  const jsxGzip = gzipSync(Buffer.from(jsx, 'utf8')).length;
  if (cssGzip > BUDGET.cssGzip) fail(slug, `CSS gzip ${cssGzip}B exceeds budget ${BUDGET.cssGzip}B`);
  if (jsxGzip > BUDGET.jsxGzip) fail(slug, `React gzip ${jsxGzip}B exceeds budget ${BUDGET.jsxGzip}B`);

  /* 6 — demo sanity */
  if (!demo.includes('./vela-tokens.css')) fail(slug, 'demo.html must link ./vela-tokens.css');
  if (!demo.includes('./bridge.js')) fail(slug, 'demo.html must include ./bridge.js');
  if (!demo.includes(`./${slug}.css`)) fail(slug, `demo.html must link ./${slug}.css`);
  if (!/(aria-|role=|<label|<h[1-6]|<article|<section|<nav)/.test(demo)) {
    fail(slug, 'demo.html has no aria/role/label or landmark semantics');
  }

  /* 7 — React wrapper sanity */
  if (!/export default/.test(jsx)) fail(slug, `${slug}.jsx must default-export a component`);
  if (/\sclass=/.test(jsx)) fail(slug, `${slug}.jsx uses class= instead of className=`);
  if (!jsx.includes(`./${slug}.css`)) fail(slug, `${slug}.jsx must import ./${slug}.css`);

  /* 8 — built artifacts (nx build first) */
  const built = [
    join(DOCS, 'r', `${slug}.json`),
    join(DOCS, 'components', `${slug}.html`),
    join(DOCS, 'demos', `${slug}.html`),
  ];
  for (const file of built) {
    if (!existsSync(file)) fail(slug, `built artifact missing: ${file.slice(ROOT.length + 1)} — run npm run build`);
  }

  rows.push({ slug, category: meta.category, cssGzip, jsxGzip, tokens: [...new Set([...css.matchAll(/var\((--v-[\w-]+)/g)].map((m) => m[1]))].length });
}

/* registry index sanity */
const indexFile = join(DOCS, 'r', 'index.json');
if (existsSync(indexFile)) {
  const index = JSON.parse(readFileSync(indexFile, 'utf8'));
  if (index.count !== slugs.length) fail('registry', `r/index.json count ${index.count} ≠ ${slugs.length} components on disk`);
} else {
  fail('registry', 'apps/docs/r/index.json missing — run npm run build');
}

/* report */
const pad = (s, n) => String(s).padEnd(n);
console.log(`\nVela UI · quality gates (${slugs.length} components)\n`);
console.log(`  ${pad('component', 18)} ${pad('category', 9)} ${pad('css gzip', 10)} ${pad('react gzip', 11)} tokens`);
console.log(`  ${'-'.repeat(60)}`);
for (const r of rows) {
  console.log(`  ${pad(r.slug, 18)} ${pad(r.category, 9)} ${pad(r.cssGzip + ' B', 10)} ${pad(r.jsxGzip + ' B', 11)} ${r.tokens}`);
}

const totalCss = rows.reduce((sum, r) => sum + r.cssGzip, 0);
console.log(`\n  total CSS gzip: ${(totalCss / 1024).toFixed(1)} KB · budgets: css ≤ ${BUDGET.cssGzip} B, react ≤ ${BUDGET.jsxGzip} B per item`);

if (warnings.length) {
  console.log('\nwarnings:');
  warnings.forEach((w) => console.log(`  ! ${w}`));
}

if (errors.length) {
  console.error(`\n✗ ${errors.length} gate(s) failed:`);
  errors.forEach((e) => console.error(`  - ${e}`));
  process.exit(1);
}

console.log('\n✓ all gates passed\n');
