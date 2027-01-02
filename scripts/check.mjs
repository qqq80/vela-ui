#!/usr/bin/env node
// Vela UI quality gates — runs locally and in CI (`npm run check`).
// Gates: metadata · token compliance · linear-transition ban · reduced-motion guard · interaction states (focus / hover / press) · size budget · demo sanity · wrapper a11y parity · built artifacts.
// Motion components may ship a framework-agnostic core (`<slug>.js`, zero deps, imported by all wrappers).
// Their default budgets can be raised per component via `meta.budget = { css, core, wrapper }` (hard caps enforced).
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { parse as parseSfc, compileScript, compileTemplate } from '@vue/compiler-sfc';
import { compile as compileSvelte } from 'svelte/compiler';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const REG = join(ROOT, 'registry');
const DOCS = join(ROOT, 'apps', 'docs');
const CATEGORIES = ['micro', 'text', 'overlay', 'surface', 'motion'];
const CONSTRAINTS = JSON.parse(readFileSync(join(ROOT, 'constraints.json'), 'utf8'));
const BUDGET = {
  cssGzip: CONSTRAINTS.budgets.component.cssGzip,
  jsxGzip: CONSTRAINTS.budgets.component.wrapperGzip,
  wrapperGzip: CONSTRAINTS.budgets.component.wrapperGzip,
  vueGzip: CONSTRAINTS.budgets.component.wrapperGzip,
  svelteGzip: CONSTRAINTS.budgets.component.wrapperGzip,
  coreGzip: CONSTRAINTS.budgets.component.coreGzip,
};
const BUDGET_CAP = CONSTRAINTS.budgets.cap;
const REDUCED_MAX_MS = CONSTRAINTS.motion.reducedMotionMaxMs;

const errors = [];
const warnings = [];
const rows = [];

function fail(slug, message) {
  errors.push(`[${slug}] ${message}`);
}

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

const slugs = readdirSync(REG, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith('_'))
  .map((d) => d.name)
  .sort();

for (const slug of slugs) {
  const base = join(REG, slug);
  const need = ['meta.json', `${slug}.css`, `${slug}.jsx`, `${slug}.vue`, `${slug}.svelte`, 'demo.html'];
  for (const file of need) {
    if (!existsSync(join(base, file))) {
      fail(slug, `missing file ${file}`);
    }
  }
  if (need.some((f) => !existsSync(join(base, f)))) continue;

  const meta = JSON.parse(readFileSync(join(base, 'meta.json'), 'utf8'));
  const corePath = join(base, `${slug}.js`);
  const hasCore = existsSync(corePath);
  const core = hasCore ? readFileSync(corePath, 'utf8') : '';
  const css = readFileSync(join(base, `${slug}.css`), 'utf8');
  const jsx = readFileSync(join(base, `${slug}.jsx`), 'utf8');
  const vue = readFileSync(join(base, `${slug}.vue`), 'utf8');
  const svelte = readFileSync(join(base, `${slug}.svelte`), 'utf8');
  const demo = readFileSync(join(base, 'demo.html'), 'utf8');

  /* 1 — metadata */
  for (const key of ['name', 'title', 'titleZh', 'description', 'descriptionEn', 'category', 'a11y']) {
    if (!meta[key] || String(meta[key]).trim().length < 2) fail(slug, `meta.${key} is required`);
  }
  if (meta.name !== slug) fail(slug, `meta.name "${meta.name}" must equal directory name "${slug}"`);
  if (!CATEGORIES.includes(meta.category)) fail(slug, `meta.category "${meta.category}" is not one of ${CATEGORIES.join(', ')}`);
  if (!Array.isArray(meta.variants) || meta.variants.length === 0) fail(slug, 'meta.variants must be a non-empty array');
  if (!Array.isArray(meta.deps)) fail(slug, 'meta.deps must be an array (use [] for none)');
  if (!Array.isArray(meta.frameworks) || !['react', 'vue', 'svelte'].every((f) => meta.frameworks.includes(f))) {
    fail(slug, 'meta.frameworks must include react, vue and svelte');
  }
  const budget = { cssGzip: BUDGET.cssGzip, coreGzip: BUDGET.coreGzip, wrapperGzip: BUDGET.jsxGzip };
  if (meta.budget !== undefined) {
    const keys = { css: 'cssGzip', core: 'coreGzip', wrapper: 'wrapperGzip' };
    if (!meta.budget || typeof meta.budget !== 'object' || Array.isArray(meta.budget)) {
      fail(slug, 'meta.budget must be an object like { css, core, wrapper } (bytes, gzip)');
    } else {
      for (const [key, value] of Object.entries(meta.budget)) {
        if (!(key in keys)) { fail(slug, `meta.budget.${key} is not one of css / core / wrapper`); continue; }
        if (!Number.isInteger(value) || value <= 0) { fail(slug, `meta.budget.${key} must be a positive integer`); continue; }
        if (value > BUDGET_CAP[keys[key]]) { fail(slug, `meta.budget.${key} ${value} exceeds hard cap ${BUDGET_CAP[keys[key]]}`); continue; }
        if (value > BUDGET[keys[key]]) budget[keys[key]] = value;
      }
    }
  }

  /* 2 — token compliance */
  const stripped = stripAllowed(css);
  const rawDuration = stripped.match(/(?<![\w-])\d+(?:\.\d+)?m?s\b/g);
  if (rawDuration) fail(slug, `raw duration literal(s) ${[...new Set(rawDuration)].join(', ')} — use --v-dur-* / --v-stagger tokens`);
  if (/cubic-bezier\(/.test(stripped)) fail(slug, 'raw cubic-bezier() — use --v-ease-* tokens');
  if (/var\(--v-[\w-]+/.test(css) === false) fail(slug, 'CSS does not reference any --v-* token');

  /* 2b — linear easing belongs to looping animations only, never to visible transitions.
     Discrete properties (visibility / display) are exempt: their timing is a step, not a curve. */
  const linearItems = [...stripped.matchAll(/\btransition\s*:([^;{}]+)/g)]
    .flatMap((m) => m[1].split(','))
    .map((item) => item.trim())
    .filter((item) => /\blinear\b/.test(item) && !/^(visibility|display)\b/.test(item));
  if (linearItems.length) {
    fail(slug, `linear easing on visible transition(s): ${linearItems.join(' | ')} — use a --v-ease-* token (linear is for loops / discrete properties only)`);
  }

  /* 3 — reduced-motion guard (present and actually disables motion) */
  const rmBlock = reducedMotionBlock(css.replace(/\/\*[\s\S]*?\*\//g, ''));
  if (!rmBlock) fail(slug, 'missing @media (prefers-reduced-motion: reduce) guard');
  else if (!(new RegExp(`(${REDUCED_MAX_MS}ms|animation:\\s*none|transition:\\s*none)`).test(rmBlock))) {
    fail(slug, `reduced-motion guard does not disable motion (expected ${REDUCED_MAX_MS}ms, animation: none or transition: none)`);
  }

  /* 4 — interaction states: focus, hover and press (DESIGN.md § 05) */
  const pointer = /cursor:\s*pointer/.test(css);
  const isInput = /<(input|textarea|select)\b/.test(demo);
  const interactive = pointer || isInput;
  const hasFocus = /:(focus-visible|focus-within)/.test(stripped);
  const hasHover = /:hover/.test(stripped);
  const hasPress = /:active/.test(stripped);
  if (/outline:\s*none/.test(stripped) && !hasFocus) {
    fail(slug, 'outline: none without a :focus-visible / :focus-within substitute');
  }
  if (interactive && !hasFocus) fail(slug, 'interactive component has no :focus-visible / :focus-within style');
  if (interactive && !hasHover) fail(slug, 'interactive component has no :hover state');
  if (pointer && !hasPress) fail(slug, 'clickable component has no :active press state');

  /* 5 — size budgets */
  const cssGzip = gzipSync(Buffer.from(css, 'utf8')).length;
  const jsxGzip = gzipSync(Buffer.from(jsx, 'utf8')).length;
  const vueGzip = gzipSync(Buffer.from(vue, 'utf8')).length;
  const svelteGzip = gzipSync(Buffer.from(svelte, 'utf8')).length;
  const coreGzip = hasCore ? gzipSync(Buffer.from(core, 'utf8')).length : 0;
  if (cssGzip > budget.cssGzip) fail(slug, `CSS gzip ${cssGzip}B exceeds budget ${budget.cssGzip}B`);
  if (coreGzip > budget.coreGzip) fail(slug, `core JS gzip ${coreGzip}B exceeds budget ${budget.coreGzip}B`);
  for (const [label, size] of [['React', jsxGzip], ['Vue', vueGzip], ['Svelte', svelteGzip]]) {
    if (size > budget.wrapperGzip) fail(slug, `${label} wrapper gzip ${size}B exceeds budget ${budget.wrapperGzip}B`);
  }

  /* 5b — optional framework-agnostic core (zero deps, imported by every wrapper) */
  if (hasCore) {
    if (/(^|\n)\s*import\s+[^('"\s]/.test(core) || /\brequire\s*\(/.test(core)) {
      fail(slug, `${slug}.js core must stay dependency-free (no import / require)`);
    }
    if (!/export\s+(default|function|const)/.test(core)) fail(slug, `${slug}.js core must export its initializer`);
    for (const [ext, code] of [['jsx', jsx], ['vue', vue], ['svelte', svelte]]) {
      if (!code.includes(`./${slug}.js`)) fail(slug, `${ext} wrapper must reuse the core: import './${slug}.js' instead of re-implementing it`);
    }
    const coreTimers = [...core.matchAll(/setTimeout\([^,]+,\s*(\d+(?:\.\d+)?)\s*\)/g)]
      .map((m) => Number(m[1]))
      .filter((n) => n >= 100);
    if (coreTimers.length) fail(slug, `core raw setTimeout duration(s) ${coreTimers.join(', ')} — read --v-dur-* via getComputedStyle`);
  } else {
    for (const [ext, code] of [['jsx', jsx], ['vue', vue], ['svelte', svelte]]) {
      if (code.includes(`./${slug}.js`)) fail(slug, `${ext} imports ./${slug}.js but registry/${slug}/${slug}.js is missing`);
    }
  }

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

  /* 7b — Vue SFC sanity + compile */
  if (!vue.includes(`./${slug}.css`)) fail(slug, `${slug}.vue must import ./${slug}.css`);
  try {
    const { descriptor, errors: parseErrors } = parseSfc(vue, { filename: `${slug}.vue` });
    if (parseErrors.length) {
      fail(slug, `Vue SFC parse error: ${parseErrors[0].message.split('\n')[0]}`);
    } else if (!descriptor.template) {
      fail(slug, `${slug}.vue has no <template>`);
    } else {
      const script = compileScript(descriptor, { id: slug });
      const template = compileTemplate({
        source: descriptor.template.content,
        filename: `${slug}.vue`,
        id: slug,
        compilerOptions: { bindingMetadata: script.bindings },
      });
      if (template.errors.length) fail(slug, `Vue template error: ${String(template.errors[0]).split('\n')[0]}`);
    }
  } catch (error) {
    fail(slug, `Vue SFC compile error: ${error.message.split('\n')[0]}`);
  }

  /* 7c — Svelte component sanity + compile (runes syntax) */
  if (!svelte.includes(`./${slug}.css`)) fail(slug, `${slug}.svelte must import ./${slug}.css`);
  try {
    const compiled = compileSvelte(svelte, { filename: `${slug}.svelte`, generate: 'client' });
    for (const warning of compiled.warnings || []) {
      warnings.push(`[${slug}] svelte ${warning.code}: ${warning.message.split('\n')[0]}`);
    }
  } catch (error) {
    fail(slug, `Svelte compile error: ${error.message.split('\n')[0]}`);
  }

  /* 7d — a11y semantic parity across React / Vue / Svelte wrappers */
  const semanticAttrs = (code) => [...new Set(
    [...code.matchAll(/\b(aria-[\w-]+|role=(?:"[\w-]+"|'[\w-]+'|\{['"][\w-]+['"]\}))/g)]
      .map((m) => m[1].replace(/^role=(?:'|"|\{['"])/, 'role="').replace(/(?:'|")\}$/, '"')),
  )].sort();
  const sem = { react: semanticAttrs(jsx), vue: semanticAttrs(vue), svelte: semanticAttrs(svelte) };
  const reactSem = sem.react.join(', ');
  for (const [fw, attrs] of [['vue', sem.vue], ['svelte', sem.svelte]]) {
    if (attrs.join(', ') !== reactSem) {
      fail(slug, `a11y semantic drift in ${fw} wrapper — react [${reactSem}] vs ${fw} [${attrs.join(', ')}]`);
    }
  }

  /* 8 — built artifacts (nx build first) */
  const built = [
    join(DOCS, 'r', `${slug}.json`),
    join(DOCS, 'components', `${slug}.html`),
    join(DOCS, 'demos', `${slug}.html`),
  ];
  for (const file of built) {
    if (!existsSync(file)) fail(slug, `built artifact missing: ${file.slice(ROOT.length + 1)} — run npm run build`);
  }

  /* 9 — JS timers follow tokens (no raw millisecond setTimeout literals) and
        rAF progress is clamped at both ends (the first rAF timestamp can be
     earlier than a performance.now() captured just before, which made
     count-ups start at negative values) */
  for (const [ext, code] of [['jsx', jsx], ['vue', vue], ['svelte', svelte]]) {
    const rawTimers = [...code.matchAll(/setTimeout\([^,]+,\s*(\d+(?:\.\d+)?)\s*\)/g)]
      .map((m) => Number(m[1]))
      .filter((n) => n >= 100);
    if (rawTimers.length) {
      fail(slug, `${ext} raw setTimeout duration(s) ${rawTimers.join(', ')} — read --v-dur-* via getComputedStyle`);
    }
  }
  for (const [ext, code] of [['jsx', jsx], ['vue', vue], ['svelte', svelte], ['demo.html', demo], ['js', core]]) {
    const unclamped = [...code.matchAll(/Math\.min\(\s*1\s*,\s*\(now\s*-/g)];
    if (unclamped.length) {
      fail(slug, `${ext} clamps rAF progress only at 1 — wrap it in Math.max(0, …) so the first frame cannot go negative`);
    }
  }

  rows.push({
    slug,
    category: meta.category,
    cssGzip,
    coreGzip,
    jsxGzip,
    vueGzip,
    svelteGzip,
    budget: meta.budget ? budget : null,
    tokens: [...new Set([...css.matchAll(/var\((--v-[\w-]+)/g)].map((m) => m[1]))].length,
  });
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
console.log(
  `  ${pad('component', 18)} ${pad('category', 9)} ${pad('css', 9)} ${pad('core', 9)} ${pad('react', 9)} ${pad('vue', 9)} ${pad('svelte', 9)} tokens`,
);
console.log(`  ${'-'.repeat(81)}`);
for (const r of rows) {
  console.log(
    `  ${pad(r.slug, 18)} ${pad(r.category, 9)} ${pad(r.cssGzip + ' B', 9)} ${pad(r.coreGzip ? r.coreGzip + ' B' : '—', 9)} ${pad(r.jsxGzip + ' B', 9)} ${pad(r.vueGzip + ' B', 9)} ${pad(r.svelteGzip + ' B', 9)} ${r.tokens}${r.budget ? ' *' : ''}`,
  );
}

const totalCss = rows.reduce((sum, r) => sum + r.cssGzip, 0);
const totalCore = rows.reduce((sum, r) => sum + r.coreGzip, 0);
const totalJs = rows.reduce((sum, r) => sum + r.jsxGzip + r.vueGzip + r.svelteGzip, 0);
console.log(
  `\n  total CSS gzip: ${(totalCss / 1024).toFixed(1)} KB · core gzip: ${(totalCore / 1024).toFixed(1)} KB · wrappers gzip: ${(totalJs / 1024).toFixed(1)} KB · default budgets: ≤ ${BUDGET.cssGzip} B css / ${BUDGET.coreGzip} B core / ${BUDGET.jsxGzip} B wrapper`,
);
const raised = rows.filter((r) => r.budget);
if (raised.length) {
  console.log('  * raised via meta.budget:');
  raised.forEach((r) => console.log(`    ${r.slug} → css ≤ ${r.budget.cssGzip} B · core ≤ ${r.budget.coreGzip} B · wrapper ≤ ${r.budget.wrapperGzip} B`));
}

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
