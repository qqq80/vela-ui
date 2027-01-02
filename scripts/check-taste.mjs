#!/usr/bin/env node
// Taste audit — the machine-checkable half of DESIGN.md § 09 (anti-patterns), plus doc drift.
// Read-only, zero-dependency: it never edits sources. Run with `npm run check:taste`.
// The remaining half (one primary CTA per screen, one strong motion element per screen,
// hover never inventing new controls) stays a human review item — see CONTRIBUTING.md.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const REG = join(ROOT, 'registry');
const BLOCKS = join(ROOT, 'blocks');
const DOCS = join(ROOT, 'apps', 'docs');
const TOKENS = join(ROOT, 'packages', 'tokens', 'dist', 'tokens.css');

const rel = (file) => file.slice(ROOT.length + 1);
const dirsIn = (dir) =>
  existsSync(dir)
    ? readdirSync(dir, { withFileTypes: true })
        .filter((entry) => entry.isDirectory() && !entry.name.startsWith('_'))
        .map((entry) => entry.name)
        .sort()
    : [];

const components = dirsIn(REG);
const blocks = dirsIn(BLOCKS);

const demoFiles = [
  ...components.map((slug) => join(REG, slug, 'demo.html')),
  ...components.map((slug) => join(REG, slug, 'meta.json')),
  ...blocks.flatMap((name) => [join(BLOCKS, name, 'block.html'), join(BLOCKS, name, 'meta.json')]),
  join(ROOT, 'scripts', 'build-site.mjs'),
  join(DOCS, 'assets', 'site.css'),
];
const cssFiles = [
  ...components.map((slug) => join(REG, slug, `${slug}.css`)),
  ...blocks.map((name) => join(BLOCKS, name, 'block.css')),
  join(DOCS, 'assets', 'site.css'),
];

function scan(files, pattern) {
  const hits = [];
  for (const file of files) {
    if (!existsSync(file)) continue;
    const lines = readFileSync(file, 'utf8').split('\n');
    lines.forEach((line, index) => {
      const match = line.match(pattern);
      if (match) hits.push(`${rel(file)}:${index + 1}  ${match[0].slice(0, 48)}`);
    });
  }
  return hits;
}

const results = [];
function rule(name, run) {
  const outcome = run();
  results.push({ name, ...outcome });
}

/* 1 — no emoji as icons (true emoji only: U+1F000–1FAFF, flags, emoji presentation selector) */
rule('no emoji icons', () => {
  const hits = scan(demoFiles, /[\u{1F000}-\u{1FAFF}\u{1F1E6}-\u{1F1FF}\u{FE0F}]/u);
  return {
    ok: hits.length === 0,
    detail: `${demoFiles.length} demo / meta files scanned`,
    problems: hits,
  };
});

/* 2 — no placeholder copy */
rule('no placeholder copy', () => {
  const hits = scan(
    [...demoFiles, join(ROOT, 'README.md')],
    /lorem ipsum|scroll to explore|示例标题|coming soon|敬请期待/i,
  );
  return {
    ok: hits.length === 0,
    detail: 'lorem ipsum / scroll to explore / 示例标题 / coming soon / 敬请期待',
    problems: hits,
  };
});

/* 3 — no `transition: all` */
rule('no transition: all', () => {
  const hits = scan(cssFiles, /transition\s*:[^;{}]*\ball\b/);
  return {
    ok: hits.length === 0,
    detail: `${cssFiles.length} stylesheets scanned`,
    problems: hits,
  };
});

/* 4 — pure black never used as a colour (neutral black inside shadows is fine) */
rule('no pure black colour', () => {
  const hits = scan(
    cssFiles,
    /(?:background(?:-color)?|(?<![-\w])color)\s*:\s*(?:#000\b|#000000\b|black\b)/,
  );
  return {
    ok: hits.length === 0,
    detail: 'background / color declarations',
    problems: hits,
  };
});

/* 5 — every token DESIGN.md talks about exists in the built tokens */
rule('DESIGN.md tokens exist', () => {
  const design = readFileSync(join(ROOT, 'DESIGN.md'), 'utf8');
  const tokenCss = readFileSync(TOKENS, 'utf8');
  const referenced = [...new Set(design.match(/--v-[a-z0-9-]+/g) || [])].sort();
  const missing = referenced.filter((token) => !tokenCss.includes(`${token}:`));
  return {
    ok: missing.length === 0,
    detail: `${referenced.length} tokens referenced · all defined in tokens.css`,
    problems: missing.map((token) => `${token} (DESIGN.md)`),
  };
});

/* 6 — counts and size totals in README / SKILL.md / workflow match the repo on disk */
rule('docs match the repo', () => {
  const problems = [];
  const readme = readFileSync(join(ROOT, 'README.md'), 'utf8');
  const skill = readFileSync(join(ROOT, 'skills', 'vela-ui', 'SKILL.md'), 'utf8');
  const workflow = readFileSync(join(ROOT, '.github', 'workflows', 'visual-baselines.yml'), 'utf8');
  const baselineDir = join(ROOT, 'tests', 'visual');
  const baselines = existsSync(baselineDir)
    ? readdirSync(baselineDir).filter((file) => file.endsWith('.png')).length
    : 0;
  const expectedBaselines = (components.length + blocks.length) * 3;

  const expect = (label, haystack, pattern, wanted) => {
    const match = haystack.match(pattern);
    if (!match) {
      problems.push(`${label}: pattern not found — update check-taste.mjs alongside the doc`);
      return;
    }
    const got = Number(match[1]);
    if (got !== wanted) problems.push(`${label}: doc says ${got}, repo has ${wanted}`);
  };

  expect('README components badge', readme, /components-(\d+)%20/, components.length);
  expect('README 组件目录 heading', readme, /## 组件目录（(\d+) 个/, components.length);
  expect('README MCP sentence', readme, /把 (\d+) 个组件、/, components.length);
  expect('README gzip summary', readme, /当前 (\d+) 个组件 CSS 合计/, components.length);
  expect('README blocks sentence', readme, /组件计数仍是 (\d+)/, components.length);
  expect('SKILL.md description', skill, /Includes (\d+) components/, components.length);
  expect('SKILL.md catalog', skill, /## Catalog \((\d+)\)/, components.length);
  expect('visual workflow', workflow, /all (\d+):/, components.length + blocks.length);

  for (const [label, pattern, wanted] of [
    ['README baseline count', /(\d+) 张(?:视觉)?(?:基线|截图)/g, baselines],
    ['README component/block split', /(\d+) 组件 \+ (\d+) blocks/g, null],
  ]) {
    const matches = [...readme.matchAll(pattern)];
    if (!matches.length) problems.push(`${label}: pattern not found`);
    for (const match of matches) {
      if (wanted === null) {
        if (Number(match[1]) !== components.length || Number(match[2]) !== blocks.length) {
          problems.push(`${label}: doc says ${match[1]} + ${match[2]}, repo has ${components.length} + ${blocks.length}`);
        }
      } else if (Number(match[1]) !== wanted) {
        problems.push(`${label}: doc says ${match[1]}, repo has ${baselines} baselines`);
      }
    }
  }
  if (baselines !== expectedBaselines) {
    problems.push(`visual baselines: tests/visual has ${baselines} PNG, expected ${expectedBaselines} = (${components.length} + ${blocks.length}) × 3 modes`);
  }

  return {
    ok: problems.length === 0,
    detail: `${components.length} components · ${blocks.length} blocks · ${baselines} baselines`,
    problems,
  };
});

/* 7 — README size totals equal the gzip sums the gate prints */
rule('README size totals', () => {
  const problems = [];
  const sum = (files) =>
    files.filter(existsSync).reduce((total, file) => total + gzipSync(readFileSync(file)).length, 0);
  const css = sum(components.map((slug) => join(REG, slug, `${slug}.css`)));
  const core = sum(components.map((slug) => join(REG, slug, `${slug}.js`)));
  const wrappers = sum(
    components.flatMap((slug) =>
      ['jsx', 'vue', 'svelte'].map((ext) => join(REG, slug, `${slug}.${ext}`)),
    ),
  );
  const kb = (bytes) => (bytes / 1024).toFixed(1);
  const readme = readFileSync(join(ROOT, 'README.md'), 'utf8');
  const match = readme.match(
    /CSS 合计 \*\*([\d.]+) KB \(gzip\)\*\*，零依赖核心 JS 合计 \*\*([\d.]+) KB \(gzip\)\*\*，三种封装合计 \*\*([\d.]+) KB \(gzip\)\*\*/,
  );
  if (!match) {
    problems.push('README: gzip summary sentence not found');
  } else {
    const actual = [kb(css), kb(core), kb(wrappers)];
    actual.forEach((value, index) => {
      if (Number(match[index + 1]) !== Number(value)) {
        problems.push(`README: total ${['css', 'core', 'wrappers'][index]} says ${match[index + 1]} KB, repo is ${value} KB`);
      }
    });
  }
  return {
    ok: problems.length === 0,
    detail: `${kb(css)} KB css · ${kb(core)} KB core · ${kb(wrappers)} KB wrappers`,
    problems,
  };
});

/* 8 — home page principles stay a bento, never three equal columns (DESIGN.md § 06) */
rule('home principles bento', () => {
  const problems = [];
  const siteCss = readFileSync(join(DOCS, 'assets', 'site.css'), 'utf8');
  const block = siteCss.match(/\.principles\s*\{[^}]*\}/);
  if (!block) problems.push('site.css: .principles rule not found');
  else if (/repeat\(3/.test(block[0])) problems.push('site.css: .principles is three equal columns again — use the bento layout');
  const index = join(DOCS, 'index.html');
  if (!existsSync(index)) {
    problems.push('apps/docs/index.html missing — run npm run build first');
  } else if (!readFileSync(index, 'utf8').includes('principle--lead')) {
    problems.push('index.html: principles section has no lead card');
  }
  return {
    ok: problems.length === 0,
    detail: 'lead card spans two rows · two stacked cards',
    problems,
  };
});

/* report */
const pad = (text, width) => String(text).padEnd(width);
console.log('\nVela UI · taste audit (DESIGN.md § 09 + doc drift)\n');
for (const result of results) {
  console.log(`  ${result.ok ? '✓' : '✗'}  ${pad(result.name, 24)} ${result.ok ? result.detail : ''}`);
  if (!result.ok) {
    for (const problem of result.problems) console.log(`       - ${problem}`);
  }
}

const failed = results.filter((result) => !result.ok);
if (failed.length) {
  console.error(`\n✗ ${failed.length} taste rule(s) failed\n`);
  process.exit(1);
}
console.log('\n✓ taste audit passed\n');
