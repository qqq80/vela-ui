#!/usr/bin/env node
// Zero-dependency static site + registry builder for Vela UI.
// Reads registry/* (the single source of truth) and emits:
//   apps/docs/index.html, components/*.html, playground.html
//   apps/docs/demos/*            standalone preview pages (iframe targets)
//   apps/docs/r/*.json           shadcn-compatible registry items (with embedded content)
//   apps/docs/llms.txt           machine-readable index for coding agents
import { readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const REG = join(ROOT, 'registry');
const BLOCKS_SRC = join(ROOT, 'blocks');
const DOCS = join(ROOT, 'apps', 'docs');
const OUT_R = join(DOCS, 'r');
const OUT_D = join(DOCS, 'demos');
const OUT_C = join(DOCS, 'components');
const OUT_B = join(DOCS, 'blocks');

const SITE = {
  name: 'Vela UI',
  version: JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).version,
  tagline: 'Copy the source. Keep the tokens.',
  repo: 'https://github.com/qqq80/vela-ui',
  url: 'https://qqq80.github.io/vela-ui/',
  cliPkg: '@vela-ui/cli',
};

const DIST_TOKENS = join(ROOT, 'packages', 'tokens', 'dist');
const presetCatalog = existsSync(join(DIST_TOKENS, 'presets', 'index.json'))
  ? JSON.parse(readFileSync(join(DIST_TOKENS, 'presets', 'index.json'), 'utf8'))
  : { version: '0.1.0', default: { color: 'electrolime', motion: 'signature' }, color: [], motion: [] };

// Cache-busting: GH Pages serves assets with max-age=600 and no hashed filenames,
// so a stale site.css/site.js can outlive a fresh index.html. Append a content hash.
const assetVersions = new Map();
function assetV(rel) {
  if (!assetVersions.has(rel)) {
    const file = join(DOCS, rel);
    assetVersions.set(rel, existsSync(file) ? createHash('sha1').update(readFileSync(file)).digest('hex').slice(0, 8) : '0');
  }
  return assetVersions.get(rel);
}

// Read a value straight from the built tokens so the homepage spec never drifts from tokens.css.
const tokenCss = readFileSync(join(DIST_TOKENS, 'tokens.css'), 'utf8');
function tokenValue(name) {
  const match = tokenCss.match(new RegExp(`${name}:\\s*([^;]+);`));
  return match ? match[1].trim() : '';
}

const CATEGORIES = {
  micro: { zh: '微交互', en: 'Micro' },
  text: { zh: '文本与数字', en: 'Text' },
  overlay: { zh: '浮层与折叠', en: 'Overlay' },
  surface: { zh: '背景与卡片', en: 'Surface' },
  motion: { zh: '场景动效', en: 'Motion' },
};

const PREVIEW_HEIGHT = { micro: 300, text: 340, overlay: 420, surface: 400, motion: 460 };

/* ------------------------------------------------------------------ utils */

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const gz = (s) => gzipSync(Buffer.from(s, 'utf8')).length;
const kb = (n) => `${(n / 1024).toFixed(1)} KB`;

function highlight(code, lang) {
  let s = esc(code);
  if (lang === 'html' || lang === 'vue' || lang === 'svelte') {
    s = s.replace(/(&lt;\/?)([\w-]+)/g, '$1<span class="tk-tag">$2</span>');
    s = s.replace(/([\w-]+)(=)(&quot;[^&]*?&quot;)/g, '<span class="tk-attr">$1</span>$2<span class="tk-str">$3</span>');
    return s;
  }
  const hold = [];
  const put = (cls, text) => {
    hold.push(`<span class="tk-${cls}">${text}</span>`);
    return `\u0000${hold.length - 1}\u0000`;
  };
  s = s.replace(/\/\*[\s\S]*?\*\//g, (m) => put('com', m));
  s = s.replace(/(&#39;[^\n]*?&#39;|&quot;[^\n]*?&quot;)/g, (m) => put('str', m));
  if (lang === 'css') s = s.replace(/^(\s*)(--[\w-]+)(:)/gm, (m, a, b, c) => a + put('prop', b) + c);
  s = s.replace(/\u0000(\d+)\u0000/g, (m, i) => hold[Number(i)]);
  return s;
}

function extractMarkup(demo) {
  const match = demo.match(/<body[^>]*>([\s\S]*)<\/body>/i);
  if (!match) return '';
  return match[1]
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .trim();
}

/* ---------------------------------------------------------------- collect */

const distCss = join(ROOT, 'packages', 'tokens', 'dist', 'tokens.css');
if (!existsSync(distCss)) {
  console.error('[build] packages/tokens/dist/tokens.css missing — run `npm run build:tokens` first.');
  process.exit(1);
}

for (const dir of [OUT_R, OUT_D, OUT_C, OUT_B]) {
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
}
mkdirSync(join(DOCS, 'assets'), { recursive: true });

const components = readdirSync(REG, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith('_'))
  .map((d) => d.name)
  .map((slug) => {
    const base = join(REG, slug);
    const meta = JSON.parse(readFileSync(join(base, 'meta.json'), 'utf8'));
    const css = readFileSync(join(base, `${slug}.css`), 'utf8');
    const corePath = join(base, `${slug}.js`);
    const core = existsSync(corePath) ? readFileSync(corePath, 'utf8') : '';
    const jsx = readFileSync(join(base, `${slug}.jsx`), 'utf8');
    const vue = readFileSync(join(base, `${slug}.vue`), 'utf8');
    const svelte = readFileSync(join(base, `${slug}.svelte`), 'utf8');
    const demo = readFileSync(join(base, 'demo.html'), 'utf8');
    const tokens = [...new Set([...css.matchAll(/var\((--v-[\w-]+)/g)].map((m) => m[1]))];
    return {
      slug,
      meta,
      css,
      core,
      jsx,
      vue,
      svelte,
      demo,
      markup: extractMarkup(demo),
      tokens,
      cssGzip: gz(css),
      coreGzip: core ? gz(core) : 0,
      jsxGzip: gz(jsx),
      vueGzip: gz(vue),
      svelteGzip: gz(svelte),
      cssRaw: Buffer.byteLength(css),
    };
  })
  .sort((a, b) => (a.meta.order ?? 99) - (b.meta.order ?? 99));

/* -------------------------------------------------------- collect blocks */

const blocks = existsSync(BLOCKS_SRC)
  ? readdirSync(BLOCKS_SRC, { withFileTypes: true })
      .filter((d) => d.isDirectory() && !d.name.startsWith('_'))
      .map((d) => {
        const base = join(BLOCKS_SRC, d.name);
        const meta = JSON.parse(readFileSync(join(base, 'meta.json'), 'utf8'));
        const html = readFileSync(join(base, 'block.html'), 'utf8').trim();
        const css = readFileSync(join(base, 'block.css'), 'utf8');
        const jsPath = join(base, 'block.js');
        const js = existsSync(jsPath) ? readFileSync(jsPath, 'utf8') : '';
        return {
          slug: d.name,
          meta,
          html,
          css,
          js,
          cssGzip: gz(css),
          jsGzip: js ? gz(js) : 0,
          tokens: [...new Set([...css.matchAll(/var\((--v-[\w-]+)/g)].map((m) => m[1]))],
        };
      })
      .sort((a, b) => (a.meta.order ?? 99) - (b.meta.order ?? 99))
  : [];

/* ------------------------------------------------------- registry + demos */

writeFileSync(join(DOCS, 'assets', 'vela-tokens.css'), readFileSync(distCss, 'utf8'));
if (existsSync(join(ROOT, 'assets', 'og.png'))) {
  writeFileSync(join(DOCS, 'assets', 'og.png'), readFileSync(join(ROOT, 'assets', 'og.png')));
}
writeFileSync(join(DOCS, 'r', 'tokens.css'), readFileSync(distCss, 'utf8'));
if (existsSync(join(DIST_TOKENS, 'tailwind.css'))) {
  writeFileSync(join(DOCS, 'r', 'tokens.tailwind.css'), readFileSync(join(DIST_TOKENS, 'tailwind.css'), 'utf8'));
}
if (existsSync(join(DIST_TOKENS, 'figma-variables.json'))) {
  writeFileSync(join(OUT_R, 'figma-variables.json'), readFileSync(join(DIST_TOKENS, 'figma-variables.json'), 'utf8'));
}
const PRESETS_R = join(OUT_R, 'presets');
mkdirSync(join(PRESETS_R, 'colors'), { recursive: true });
mkdirSync(join(PRESETS_R, 'accents'), { recursive: true });
mkdirSync(join(PRESETS_R, 'motion'), { recursive: true });
for (const kind of ['colors', 'accents', 'motion']) {
  const src = join(DIST_TOKENS, 'presets', kind);
  if (!existsSync(src)) continue;
  for (const file of readdirSync(src)) {
    writeFileSync(join(PRESETS_R, kind, file), readFileSync(join(src, file), 'utf8'));
  }
}
writeFileSync(join(PRESETS_R, 'index.json'), JSON.stringify(presetCatalog, null, 2));

writeFileSync(join(OUT_D, 'vela-tokens.css'), readFileSync(distCss, 'utf8'));

for (const file of ['demo.css', 'bridge.js']) {
  writeFileSync(join(OUT_D, file), readFileSync(join(REG, '_shared', file), 'utf8'));
}

const indexItems = [];

for (const c of components) {
  const { slug, meta } = c;

  writeFileSync(join(OUT_D, `${slug}.css`), c.css);
  if (c.core) writeFileSync(join(OUT_D, `${slug}.js`), c.core);
  writeFileSync(join(OUT_D, `${slug}.html`), c.demo);

  const cssTarget = `vela/${slug}/${slug}.css`;
  const coreTarget = `vela/${slug}/${slug}.js`;
  const jsxTarget = `vela/${slug}/${slug}.jsx`;
  const vueTarget = `vela/${slug}/${slug}.vue`;
  const svelteTarget = `vela/${slug}/${slug}.svelte`;
  const files = [
    { path: cssTarget, type: 'registry:style', target: cssTarget, content: c.css },
    ...(c.core ? [{ path: coreTarget, type: 'registry:component', target: coreTarget, content: c.core }] : []),
    { path: jsxTarget, type: 'registry:component', target: jsxTarget, content: c.jsx },
  ];

  const item = {
    $schema: 'https://ui.shadcn.com/schema/registry-item.json',
    name: slug,
    type: 'registry:ui',
    title: meta.title,
    description: meta.descriptionEn || meta.description,
    dependencies: meta.deps || [],
    registryDependencies: [],
    files,
    meta: {
      titleZh: meta.titleZh,
      category: meta.category,
      variants: meta.variants,
      frameworks: meta.frameworks || ['react'],
      tokens: c.tokens,
      a11y: meta.a11y,
      size: {
        cssGzip: c.cssGzip,
        coreGzip: c.coreGzip,
        jsxGzip: c.jsxGzip,
        vueGzip: c.vueGzip,
        svelteGzip: c.svelteGzip,
        cssRaw: c.cssRaw,
      },
      // Non-React wrappers live outside `files` so shadcn/React installs stay clean.
      wrappers: {
        vue: { path: vueTarget, target: vueTarget, content: c.vue },
        svelte: { path: svelteTarget, target: svelteTarget, content: c.svelte },
      },
      previewHeight: meta.previewHeight || PREVIEW_HEIGHT[meta.category] || 340,
    },
  };

  writeFileSync(join(OUT_R, `${slug}.json`), JSON.stringify(item, null, 2));

  indexItems.push({
    name: slug,
    title: meta.title,
    titleZh: meta.titleZh,
    category: meta.category,
    description: meta.description,
    descriptionEn: meta.descriptionEn,
    variants: meta.variants,
    tags: meta.tags || [],
    cssGzip: c.cssGzip,
    coreGzip: c.coreGzip,
    jsxGzip: c.jsxGzip,
    vueGzip: c.vueGzip,
    svelteGzip: c.svelteGzip,
    frameworks: meta.frameworks || ['react'],
    deps: meta.deps || [],
    budget: meta.budget || null,
    tokens: c.tokens,
  });
}

/* -------------------------------------------------------- blocks artifacts */

const OUT_DB = join(OUT_D, 'blocks');
const OUT_RB = join(OUT_R, 'blocks');
mkdirSync(OUT_DB, { recursive: true });
mkdirSync(OUT_RB, { recursive: true });
{
  writeFileSync(join(OUT_DB, 'vela-tokens.css'), readFileSync(distCss, 'utf8'));
  for (const file of ['demo.css', 'bridge.js']) {
    writeFileSync(join(OUT_DB, file), readFileSync(join(REG, '_shared', file), 'utf8'));
  }
}
const blockIndexItems = [];
for (const b of blocks) {
  const { slug, meta } = b;
  const uses = meta.uses || [];

  /* standalone demo: fragment + shared shell, so block.html stays the only markup source */
  for (const used of uses) {
    writeFileSync(join(OUT_DB, `${used}.css`), readFileSync(join(REG, used, `${used}.css`), 'utf8'));
  }
  writeFileSync(join(OUT_DB, `${slug}.css`), b.css);
  if (b.js) writeFileSync(join(OUT_DB, `${slug}.js`), b.js);
  const demo = `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${esc(meta.title)} · Vela UI block</title>
    <link rel="stylesheet" href="./vela-tokens.css" />
    <link rel="stylesheet" href="./demo.css" />
${uses.map((u) => `    <link rel="stylesheet" href="./${u}.css" />`).join('\n')}
    <link rel="stylesheet" href="./${slug}.css" />
  </head>
  <body class="demo demo--block">
${b.html}
    <script src="./bridge.js"></script>
${b.js ? `    <script src="./${slug}.js"></script>\n` : ''}  </body>
</html>
`;
  writeFileSync(join(OUT_DB, `${slug}.html`), demo);

  /* shadcn registry:block item — components stay referenced, never embedded twice */
  const item = {
    $schema: 'https://ui.shadcn.com/schema/registry-item.json',
    name: slug,
    type: 'registry:block',
    title: meta.title,
    description: meta.descriptionEn || meta.description,
    dependencies: meta.deps || [],
    registryDependencies: uses.map((u) => `https://qqq80.github.io/vela-ui/r/${u}.json`),
    files: [
      {
        path: `vela/blocks/${slug}/${slug}.html`,
        type: 'registry:component',
        target: `vela/blocks/${slug}/${slug}.html`,
        content: b.html,
      },
      {
        path: `vela/blocks/${slug}/${slug}.css`,
        type: 'registry:style',
        target: `vela/blocks/${slug}/${slug}.css`,
        content: b.css,
      },
      ...(b.js
        ? [
            {
              path: `vela/blocks/${slug}/${slug}.js`,
              type: 'registry:component',
              target: `vela/blocks/${slug}/${slug}.js`,
              content: b.js,
            },
          ]
        : []),
    ],
    meta: {
      titleZh: meta.titleZh,
      uses,
      presets: meta.presets || null,
      tags: meta.tags || [],
      a11y: meta.a11y,
      size: { cssGzip: b.cssGzip, jsGzip: b.jsGzip },
      previewHeight: meta.previewHeight || 720,
    },
  };
  writeFileSync(join(OUT_RB, `${slug}.json`), JSON.stringify(item, null, 2));

  blockIndexItems.push({
    name: slug,
    title: meta.title,
    titleZh: meta.titleZh,
    order: meta.order ?? 99,
    description: meta.description,
    descriptionEn: meta.descriptionEn,
    uses,
    presets: meta.presets || null,
    tags: meta.tags || [],
    cssGzip: b.cssGzip,
    jsGzip: b.jsGzip,
  });
}
writeFileSync(
  join(OUT_RB, 'index.json'),
  JSON.stringify(
    {
      name: 'vela-ui-blocks',
      version: SITE.version,
      generatedAt: new Date().toISOString(),
      count: blockIndexItems.length,
      items: blockIndexItems,
    },
    null,
    2,
  ),
);

writeFileSync(
  join(OUT_R, 'index.json'),
  JSON.stringify(
    {
      name: 'vela-ui',
      version: SITE.version,
      generatedAt: new Date().toISOString(),
      count: indexItems.length,
      categories: CATEGORIES,
      items: indexItems,
    },
    null,
    2,
  ),
);

/* ------------------------------------------------------------------ shell */

function layout({ title, description, root, content, page = 'doc', scripts = '', path = 'index.html', head = '' }) {
  const canonical = new URL(path, SITE.url).href;
  const ogImage = new URL('assets/og.png', SITE.url).href;
  const seo = [
    `<link rel="canonical" href="${canonical}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="${esc(SITE.name)}">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(description)}">`,
    `<meta property="og:url" content="${canonical}">`,
    `<meta property="og:image" content="${ogImage}">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta property="og:image:alt" content="${esc(SITE.name)} — ${esc(SITE.tagline)}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${esc(title)}">`,
    `<meta name="twitter:description" content="${esc(description)}">`,
    `<meta name="twitter:image" content="${ogImage}">`,
  ].join('\n');
  const indexJson = JSON.stringify(
    components.map((c) => ({
      slug: c.slug,
      title: c.meta.title,
      zh: c.meta.titleZh,
      category: c.meta.category,
      catZh: CATEGORIES[c.meta.category].zh,
      desc: c.meta.description,
      tags: c.meta.tags || [],
    })),
  ).replace(/</g, '\\u003c');
  return `<!doctype html>
<html lang="zh-CN" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="color-scheme" content="dark light">
${seo}
<link rel="stylesheet" href="${root}assets/vela-tokens.css?v=${assetV('assets/vela-tokens.css')}">
${head}
<link rel="stylesheet" href="${root}assets/site.css?v=${assetV('assets/site.css')}">
</head>
<body class="site site--${page}">
<header class="site-header">
  <div class="wrap site-header__inner">
    <a class="brand" href="${root}index.html" aria-label="Vela UI 首页">
      <svg class="brand__mark" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 4.5 L12 19.5 L20.5 4.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
      <span class="brand__name">Vela<span class="brand__slash">/</span>UI</span>
    </a>
    <nav class="site-nav" aria-label="主导航">
      <a href="${root}index.html#components">组件</a>
      <a href="${root}blocks.html">Blocks</a>
      <a href="${root}presets.html">预设</a>
      <a href="${root}design.html">设计</a>
      <a href="${root}playground.html">Playground</a>
      <a href="${root}llms.txt">llms.txt</a>
      <a href="${SITE.repo}" target="_blank" rel="noreferrer">GitHub ↗</a>
    </nav>
    <div class="site-tools">
      <button class="tool-btn" type="button" data-cmdk aria-label="搜索组件">
        <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.6" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10.6 10.6 L14 14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
        <span>搜索</span>
        <kbd>⌘K</kbd>
      </button>
      <button class="tool-btn tool-btn--icon" type="button" data-theme-toggle aria-label="切换明暗主题">
        <svg class="icon-moon" viewBox="0 0 16 16" aria-hidden="true"><path d="M13.2 9.8A5.6 5.6 0 0 1 6.2 2.8a5.8 5.8 0 1 0 7 7z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>
        <svg class="icon-sun" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="3.2" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 1.4v1.6M8 13v1.6M1.4 8H3M13 8h1.6M3.3 3.3l1.1 1.1M11.6 11.6l1.1 1.1M12.7 3.3l-1.1 1.1M4.4 11.6l-1.1 1.1" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
      </button>
    </div>
  </div>
</header>

${content}

<footer class="site-footer">
  <div class="wrap site-footer__inner">
    <div>
      <p class="site-footer__brand">Vela<span>/</span>UI <em>${esc(SITE.tagline)}</em></p>
      <p class="site-footer__meta">MIT 许可 · 0 运行时依赖 · 由 tokens.json 驱动</p>
    </div>
    <div class="site-footer__links">
      <a href="${root}presets.html">主题预设</a>
      <a href="${root}design.html">设计语言</a>
      <a href="${root}playground.html">令牌 Playground</a>
      <a href="${root}llms.txt">llms.txt</a>
      <a href="${SITE.repo}" target="_blank" rel="noreferrer">GitHub</a>
    </div>
  </div>
</footer>

<div class="cmdk" id="cmdk" hidden>
  <div class="cmdk__scrim" data-cmdk-close></div>
  <div class="cmdk__panel" role="dialog" aria-modal="true" aria-label="搜索组件">
    <div class="cmdk__input-row">
      <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.6" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10.6 10.6 L14 14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
      <input class="cmdk__input" id="cmdk-input" type="text" placeholder="搜索组件、分类或标签…" autocomplete="off" />
      <kbd>Esc</kbd>
    </div>
    <ul class="cmdk__list" id="cmdk-list" role="listbox"></ul>
    <p class="cmdk__hint">↑↓ 选择 · Enter 打开</p>
  </div>
</div>

<script>window.VELA_ROOT=${JSON.stringify(root).replace(/</g, '\\u003c')};window.VELA_INDEX=${indexJson};window.VELA_PRESETS=${JSON.stringify(presetCatalog).replace(/</g, '\\u003c')};</script>
<script src="${root}assets/site.js?v=${assetV('assets/site.js')}"></script>
${scripts}
</body>
</html>
`;
}

/* ------------------------------------------------------------------- home */

function specCard() {
  const swatches = ['bg', 'surface', 'accent', 'accent-2', 'success', 'danger'];
  return `<div class="spec-card" aria-hidden="true">
  <div class="spec-card__bar"><span class="dot"></span><span class="dot"></span><span class="dot"></span><code>tokens.css</code></div>
  <div class="spec-card__body">
    <div class="spec-row">
      <span class="spec-row__label">color</span>
      <div class="swatches">${swatches.map((s) => `<span class="swatch" style="background:var(--v-${s})" title="--v-${s}"></span>`).join('')}</div>
    </div>
    <div class="spec-row">
      <span class="spec-row__label">easing</span>
      <div class="curves">
        <figure><svg viewBox="0 0 120 56" overflow="visible"><path d="M0 52 C26.4 0 43.2 0 120 52" fill="none" stroke="var(--v-accent)" stroke-width="2"/></svg><figcaption>--v-ease-out</figcaption></figure>
        <figure><svg viewBox="0 0 120 56" overflow="visible"><path d="M0 52 C40.8 -30 76.8 -30 120 52" fill="none" stroke="var(--v-accent-2)" stroke-width="2"/></svg><figcaption>--v-ease-spring</figcaption></figure>
      </div>
    </div>
    <div class="spec-row">
      <span class="spec-row__label">duration</span>
      <div class="durations">
        <span style="--w: 12%">dur-1 <em>120ms</em></span>
        <span style="--w: 22%">dur-2 <em>220ms</em></span>
        <span style="--w: 38%">dur-3 <em>380ms</em></span>
        <span style="--w: 62%">dur-4 <em>620ms</em></span>
      </div>
    </div>
  </div>
</div>`;
}

function componentCard(c) {
  const { slug, meta } = c;
  return `<article class="card" data-category="${meta.category}" data-search="${esc(
    [slug, meta.title, meta.titleZh, meta.description, ...(meta.tags || [])].join(' ').toLowerCase(),
  )}">
  <div class="card__preview">
    <iframe class="card__frame" src="./demos/${slug}.html" data-demo="${slug}" loading="lazy" title="${esc(meta.title)} 交互预览，可直接操作" tabindex="-1"></iframe>
    <span class="card__hint" aria-hidden="true">可直接交互</span>
  </div>
  <a class="card__meta" href="./components/${slug}.html" aria-label="查看 ${esc(meta.title)} 详情与源码">
    <span class="card__title">${esc(meta.title)} <em>${esc(meta.titleZh)}</em></span>
    <span class="card__row">
      <span class="chip">${CATEGORIES[meta.category].zh}</span>
      <span class="mono card__size">${kb(c.cssGzip)}</span>
      <span class="card__go" aria-hidden="true">详情 →</span>
    </span>
  </a>
</article>`;
}

function homePage() {
  const totalGzip = components.reduce((sum, c) => sum + c.cssGzip, 0);
  const filters = Object.entries(CATEGORIES)
    .map(([key, value]) => `<button class="chip chip--btn" type="button" data-filter="${key}" aria-pressed="false">${value.zh}</button>`)
    .join('');
  const bandSwatches = presetCatalog.color
    .map((p) => {
      const d = p.vars.dark;
      const l = p.vars.light;
      return `<i style="background:linear-gradient(135deg, ${d.bg} 52%, ${d.accent} 52%)"></i><i style="background:linear-gradient(135deg, ${l.bg} 52%, ${l.accent} 52%)"></i>`;
    })
    .join('');

  // One lead card + two stacked cards: an asymmetric bento, never three equal columns (DESIGN.md § 06).
  const leadSpec = [
    ['--v-dur-3', '进入 / 展开'],
    ['--v-dur-press', '按下 / 松手'],
    ['--v-stagger', '组内错峰'],
  ]
    .map(([token, use]) => `<div><dt><code>${token}</code><span>${use}</span></dt><dd>${esc(tokenValue(token))}</dd></div>`)
    .join('\n      ');

  const content = `<main>
<section class="hero wrap">
  <div class="hero__copy">
    <p class="eyebrow"><span class="pulse"></span>v${SITE.version} · ${components.length} 个组件 · MIT</p>
    <h1 class="hero__title">Copy the source.<br><em>Keep the tokens.</em></h1>
    <p class="hero__lead">框架无关的动效组件库：一份 CSS 跑在 React、Vue、Svelte 或纯 HTML 里。所有时长、缓动、位移只从同一套令牌取值——改一个变量，整站动效跟着变。</p>
    <div class="hero__actions">
      <a class="btn btn--primary" href="#components">浏览 ${components.length} 个组件</a>
      <button class="cmd-chip" type="button" data-copy="npx ${SITE.cliPkg} add toggle-switch">
        <span class="cmd-chip__prompt">$</span><code>npx ${SITE.cliPkg} add toggle-switch</code>
        <span class="cmd-chip__copy">复制</span>
      </button>
    </div>
    <dl class="stats">
      <div><dt>组件</dt><dd>${components.length}</dd></div>
      <div><dt>运行时依赖</dt><dd>0</dd></div>
      <div><dt>CSS 总体积 (gzip)</dt><dd>${kb(totalGzip)}</dd></div>
      <div><dt>reduced-motion</dt><dd>100%</dd></div>
    </dl>
  </div>
  <div class="hero__art">${specCard()}</div>
</section>

<section class="principles wrap" aria-label="设计原则">
  <article class="principle principle--lead">
    <span class="principle__num">01</span>
    <h3>令牌即契约</h3>
    <p>CSS 里不写裸的时长和贝塞尔曲线，只写 <code>--v-dur-3</code>、<code>--v-ease-spring</code>。动效风格是可配置的，不是焊死的。</p>
    <dl class="principle__spec" aria-label="常用令牌取值">
      ${leadSpec}
    </dl>
    <a class="principle__link" href="design.html">读完整的设计语言 →</a>
  </article>
  <article class="principle">
    <span class="principle__num">02</span>
    <h3>复制即拥有</h3>
    <p>没有运行时包、没有样式劫持。一个组件就是一个 CSS 文件加几十行渐进增强脚本，装进项目后随便改。</p>
  </article>
  <article class="principle">
    <span class="principle__num">03</span>
    <h3>降级写进底层</h3>
    <p><code>prefers-reduced-motion</code> 时令牌层把全部时长压到 1ms，组件无需各自判断也会安静下来。</p>
  </article>
</section>

<section class="wrap presets-band" aria-label="主题预设">
  <a class="presets-band__card" href="presets.html">
    <span class="presets-band__swatches" aria-hidden="true">${bandSwatches}</span>
    <span class="presets-band__copy">
      <b>主题预设 · ${presetCatalog.color.length} 套色板 × ${presetCatalog.accent.length} 种强调色 × ${presetCatalog.motion.length} 种节奏</b>
      <span>整套色板与强调色均已过 WCAG AA 门禁，点开预设画廊实时试 ${presetCatalog.color.length * presetCatalog.accent.length * presetCatalog.motion.length} 种组合，一键复制接入代码 →</span>
    </span>
  </a>
</section>

<section class="collection wrap" id="components">
  <div class="section-head">
    <div>
      <p class="eyebrow">registry</p>
      <h2 class="section-title">组件目录</h2>
    </div>
    <div class="collection__tools">
      <div class="filters" role="group" aria-label="按分类筛选">
        <button class="chip chip--btn is-active" type="button" data-filter="all" aria-pressed="true">全部</button>
        ${filters}
      </div>
      <label class="field-search">
        <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.6" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10.6 10.6 L14 14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
        <input type="search" placeholder="筛选组件…" id="grid-search" aria-label="筛选组件" />
      </label>
    </div>
  </div>
  <div class="grid" id="grid">
    ${components.map(componentCard).join('\n')}
  </div>
  <p class="grid-empty" id="grid-empty" hidden>没有匹配的组件，换个关键词试试。</p>
</section>

<section class="install wrap" id="install">
  <div class="install__card">
    <div class="install__copy">
      <p class="eyebrow">install</p>
      <h2 class="section-title">两条命令，拿走源码</h2>
      <p>兼容 shadcn registry 协议，不装我们的 CLI 也能用；装了 CLI 可以批量添加并自动写进 <code>vela/&lt;slug&gt;/</code>。</p>
    </div>
    <div class="install__code">
      <div class="code-row"><span class="code-row__label">shadcn</span><code>npx shadcn@latest add ${'https://qqq80.github.io/vela-ui'}/r/toggle-switch.json</code></div>
      <div class="code-row"><span class="code-row__label">vela cli</span><code>npx ${SITE.cliPkg} add toggle-switch</code></div>
      <div class="code-row"><span class="code-row__label">tokens</span><code>@import './vela-tokens.css';</code></div>
    </div>
  </div>
</section>
</main>`;

  return layout({
    title: `${SITE.name} — 框架无关的动效组件库`,
    description: 'Vela UI：令牌驱动、源码可拷、框架无关的 UI 动效组件库。',
    root: './',
    content,
    page: 'home',
    path: 'index.html',
  });
}

/* ----------------------------------------------------------------- detail */

function detailPage(c, prev, next) {
  const { slug, meta } = c;
  const height = meta.previewHeight || PREVIEW_HEIGHT[meta.category] || 340;
  const cat = CATEGORIES[meta.category];
  const variants = (meta.variants || []).map((v) => `<span class="chip">${esc(v)}</span>`).join('');
  const tokenChips = c.tokens.map((t) => `<code class="tok">${esc(t)}</code>`).join('');

  const content = `<main class="wrap detail">
  <nav class="crumb" aria-label="面包屑">
    <a href="../index.html">组件</a><span>/</span><a href="../index.html#components">${cat.zh}</a><span>/</span><b>${esc(meta.title)}</b>
  </nav>

  <header class="detail__head">
    <div class="detail__heading">
      <p class="eyebrow">${cat.en.toLowerCase()} · ${slug}</p>
      <h1 class="detail__title">${esc(meta.title)} <em>${esc(meta.titleZh)}</em></h1>
      <p class="detail__lead">${esc(meta.description)}</p>
      <p class="detail__lead-en">${esc(meta.descriptionEn)}</p>
    </div>
    <dl class="detail__specs">
      <div><dt>CSS gzip</dt><dd>${kb(c.cssGzip)}</dd></div>
      ${c.core ? `<div><dt>Core JS gzip</dt><dd>${kb(c.coreGzip)}</dd></div>` : ''}
      <div><dt>React</dt><dd>${kb(c.jsxGzip)}</dd></div>
      <div><dt>Vue / Svelte</dt><dd>${kb(c.vueGzip)} / ${kb(c.svelteGzip)}</dd></div>
      <div><dt>依赖</dt><dd>${(meta.deps || []).length ? esc((meta.deps || []).join(', ')) : '0'}</dd></div>
    </dl>
  </header>

  <section class="preview" aria-label="实时预览">
    <div class="preview__bar">
      <span class="preview__tag"><span class="dot dot--live"></span>live preview</span>
      <div class="preview__actions">
        <button class="preview__btn" type="button" data-replay>重播</button>
        <button class="preview__btn" type="button" data-motion-toggle aria-pressed="false">减弱动效</button>
        <a class="preview__btn" href="../demos/${slug}.html" target="_blank" rel="noreferrer">新窗口 ↗</a>
      </div>
    </div>
    <div class="preview__stage">
      <iframe class="preview__frame" id="preview-frame" style="height:${height}px" src="../demos/${slug}.html?theme=dark" data-demo="${slug}" title="${esc(meta.title)} 实时预览"></iframe>
    </div>
  </section>

  <div class="detail__cols">
    <div class="detail__main">
      <section class="block">
        <h2 class="block__title">安装</h2>
        <div class="code-row code-row--wide">
          <code>npx ${SITE.cliPkg} add ${slug}</code>
          <button class="code-row__copy" type="button" data-copy="npx ${SITE.cliPkg} add ${slug}">复制</button>
        </div>
        <p class="block__hint">或使用 shadcn CLI：<code>npx shadcn@latest add https://qqq80.github.io/vela-ui/r/${slug}.json</code></p>
      </section>

      <section class="block">
        <div class="codetabs" data-codetabs>
          <div class="codetabs__nav" role="tablist" aria-label="代码类型">
            <button class="codetabs__tab is-active" type="button" role="tab" aria-selected="true" data-tab="css">CSS</button>
            <button class="codetabs__tab" type="button" role="tab" aria-selected="false" data-tab="html">HTML</button>
            ${c.core ? '<button class="codetabs__tab" type="button" role="tab" aria-selected="false" data-tab="core">JS</button>' : ''}
            <button class="codetabs__tab" type="button" role="tab" aria-selected="false" data-tab="jsx">React</button>
            <button class="codetabs__tab" type="button" role="tab" aria-selected="false" data-tab="vue">Vue</button>
            <button class="codetabs__tab" type="button" role="tab" aria-selected="false" data-tab="svelte">Svelte</button>
          </div>
          <div class="codetab" data-pane="css">
            <button class="code-copy" type="button" data-copy-target="pane-css">复制</button>
            <pre class="code" tabindex="0"><code id="pane-css">${highlight(c.css, 'css')}</code></pre>
          </div>
          <div class="codetab" data-pane="html" hidden>
            <button class="code-copy" type="button" data-copy-target="pane-html">复制</button>
            <pre class="code" tabindex="0"><code id="pane-html">${highlight(c.markup, 'html')}</code></pre>
          </div>
          ${c.core ? `<div class="codetab" data-pane="core" hidden>
            <button class="code-copy" type="button" data-copy-target="pane-core">复制</button>
            <pre class="code" tabindex="0"><code id="pane-core">${highlight(c.core, 'js')}</code></pre>
          </div>` : ''}
          <div class="codetab" data-pane="jsx" hidden>
            <button class="code-copy" type="button" data-copy-target="pane-jsx">复制</button>
            <pre class="code" tabindex="0"><code id="pane-jsx">${highlight(c.jsx, 'jsx')}</code></pre>
          </div>
          <div class="codetab" data-pane="vue" hidden>
            <button class="code-copy" type="button" data-copy-target="pane-vue">复制</button>
            <pre class="code" tabindex="0"><code id="pane-vue">${highlight(c.vue, 'vue')}</code></pre>
          </div>
          <div class="codetab" data-pane="svelte" hidden>
            <button class="code-copy" type="button" data-copy-target="pane-svelte">复制</button>
            <pre class="code" tabindex="0"><code id="pane-svelte">${highlight(c.svelte, 'svelte')}</code></pre>
          </div>
        </div>
      </section>

      <section class="block">
        <h2 class="block__title">无障碍</h2>
        <p class="callout">${esc(meta.a11y)}</p>
      </section>
    </div>

    <aside class="detail__side">
      <section class="block">
        <h2 class="block__title">用到的令牌 <span class="count">${c.tokens.length}</span></h2>
        <div class="toks">${tokenChips || '<span class="block__hint">—</span>'}</div>
      </section>
      <section class="block">
        <h2 class="block__title">变体</h2>
        <div class="chips">${variants}</div>
        <p class="block__hint">通过 <code>data-variant</code> / <code>data-size</code> 切换，无需改结构。</p>
      </section>
      <section class="block">
        <h2 class="block__title">文件</h2>
        <ul class="filelist">
          <li><code>vela/${slug}/${slug}.css</code></li>
          ${c.core ? `<li><code>vela/${slug}/${slug}.js</code></li>` : ''}
          <li><code>vela/${slug}/${slug}.jsx</code></li>
          <li><code>vela/${slug}/${slug}.vue</code></li>
          <li><code>vela/${slug}/${slug}.svelte</code></li>
        </ul>
      </section>
    </aside>
  </div>

  <nav class="pager" aria-label="上一个与下一个组件">
    ${prev ? `<a class="pager__link" href="./${prev.slug}.html"><span>← 上一个</span><b>${esc(prev.meta.title)}</b></a>` : '<span></span>'}
    ${next ? `<a class="pager__link pager__link--next" href="./${next.slug}.html"><span>下一个 →</span><b>${esc(next.meta.title)}</b></a>` : '<span></span>'}
  </nav>
</main>`;

  return layout({
    title: `${meta.title} · ${SITE.name}`,
    description: meta.description,
    root: '../',
    content,
    page: 'detail',
    path: `components/${c.slug}.html`,
  });
}

/* ------------------------------------------------------------- playground */

function playgroundPage() {
  const frames = ['toggle-switch', 'check-draw', 'text-reveal', 'shimmer-text']
    .map(
      (slug) => `<div class="pg-tile">
      <span class="pg-tile__label">${slug}</span>
      <iframe src="../demos/${slug}.html?theme=dark" data-demo="${slug}" title="${slug} 预览"></iframe>
    </div>`,
    )
    .join('');

  const colorOptions = presetCatalog.color
    .map((p) => `<option value="${esc(p.id)}">${esc(p.label)} · ${esc(p.labelEn)}</option>`)
    .join('');
  const accentOptions = presetCatalog.accent
    .map((p) => {
      const a = p.swatches && p.swatches.dark ? p.swatches.dark.accent : '';
      return `<option value="${esc(p.id)}">${esc(p.label)} · ${esc(p.labelEn)}${a ? ` · ${esc(a)}` : ''}</option>`;
    })
    .join('');
  const motionOptions = presetCatalog.motion
    .map((p) => `<option value="${esc(p.id)}">${esc(p.label)} · ${esc(p.dur4)}</option>`)
    .join('');
  const baseEases = [
    ['cubic-bezier(0.22, 1, 0.36, 1)', 'ease-out'],
    ['cubic-bezier(0.34, 1.56, 0.64, 1)', 'spring（回弹）'],
    ['cubic-bezier(0.65, 0, 0.35, 1)', 'in-out'],
    ['cubic-bezier(0.55, 0, 1, 0.45)', 'in'],
  ];
  const presetEases = presetCatalog.motion
    .map((p) => [p.vars['ease-out'], `${p.label}（${p.labelEn}）`])
    .filter(([v]) => v && !baseEases.some(([b]) => b === v));
  const easeOptions = [...baseEases, ...presetEases]
    .map(([v, label]) => `<option value="${esc(v)}">${esc(label)}</option>`)
    .join('');

  const content = `<main class="wrap pg">
  <header class="pg__head">
    <p class="eyebrow">playground</p>
    <h1 class="section-title">改令牌，看所有组件一起变</h1>
    <p class="pg__lead">先选一组「颜色预设 × 强调色预设 × 动效预设」，再用滑块微调；所有 <code>--v-*</code> 通过 <code>postMessage</code> 实时覆盖到右侧预览。这就是「令牌即契约」的意思。</p>
  </header>

  <div class="pg__layout">
    <aside class="pg__controls" aria-label="令牌控制">
      <div class="pg-field">
        <label for="pg-color-preset">颜色预设</label>
        <select id="pg-color-preset">${colorOptions}</select>
      </div>
      <div class="pg-field">
        <label for="pg-accent-preset">强调色预设</label>
        <select id="pg-accent-preset">${accentOptions}</select>
      </div>
      <div class="pg-field">
        <label for="pg-motion-preset">动效预设</label>
        <select id="pg-motion-preset">${motionOptions}</select>
      </div>
      <div class="pg-field">
        <label for="pg-dur">基准时长 <code>--v-dur-4</code> <output id="pg-dur-out">620ms</output></label>
        <input id="pg-dur" type="range" min="150" max="1600" step="10" value="620" />
      </div>
      <div class="pg-field">
        <label for="pg-stagger">错开间距 <code>--v-stagger</code> <output id="pg-stagger-out">70ms</output></label>
        <input id="pg-stagger" type="range" min="0" max="200" step="5" value="70" />
      </div>
      <div class="pg-field">
        <label for="pg-ease">缓动 <code>--v-ease-out</code></label>
        <select id="pg-ease">${easeOptions}</select>
      </div>
      <div class="pg-field">
        <label for="pg-accent">强调色微调 <code>--v-accent</code></label>
        <div class="pg-color">
          <input id="pg-accent" type="color" value="#c8f751" />
          <code id="pg-accent-out">#c8f751</code>
        </div>
      </div>
      <div class="pg-field pg-field--row">
        <button class="btn btn--primary btn--sm" type="button" id="pg-replay">重播全部</button>
        <button class="btn btn--sm" type="button" id="pg-reset">重置令牌</button>
      </div>
    </aside>

    <section class="pg__stage" aria-label="实时预览">
      <div class="pg-grid">${frames}</div>
      <p class="pg-note">预览之间互相独立；令牌只通过消息覆盖，不修改任何源文件。</p>
    </section>
  </div>
</main>`;

  return layout({
    title: `Playground · ${SITE.name}`,
    description: '实时改写 Vela 动效令牌，观察全部组件同步变化。',
    root: '../',
    content,
    page: 'playground',
    path: 'playground.html',
  });
}

/* --------------------------------------------------------------- presets */

function presetsPage() {
  const root = './';
  const colors = presetCatalog.color;
  const accents = presetCatalog.accent;
  const motions = presetCatalog.motion;
  const head = [
    ...colors.map((p) => `<link rel="stylesheet" href="${root}r/presets/colors/${p.id}.css">`),
    ...accents.map((p) => `<link rel="stylesheet" href="${root}r/presets/accents/${p.id}.css">`),
    ...motions.map((p) => `<link rel="stylesheet" href="${root}r/presets/motion/${p.id}.css">`),
  ].join('\n');

  const pane = (v, tag) => `<span class="pz-pane" style="background:${v.bg};color:${v.text}">
          <span class="pz-pane__bar" style="background:${v.surface};border-color:${v.border}"></span>
          <span class="pz-pane__row"><i style="background:${v.accent}"></i><b>Aa</b><em>${tag}</em></span>
        </span>`;

  const colorCards = colors
    .map(
      (p) => `<button class="pz-color" type="button" data-color="${esc(p.id)}" aria-pressed="false">
      <span class="pz-color__preview" aria-hidden="true">
        ${pane(p.vars.dark, 'DARK')}
        ${pane(p.vars.light, 'LIGHT')}
      </span>
      <span class="pz-color__meta">
        <span class="pz-color__name">${esc(p.label)}<i>${esc(p.labelEn)}</i></span>
        <span class="pz-color__desc">${esc(p.description)}</span>
      </span>
    </button>`,
    )
    .join('\n');

  const accentButtons = accents
    .map((p) => {
      const sd = (p.swatches && p.swatches.dark && p.swatches.dark.accent) || '';
      const sl = (p.swatches && p.swatches.light && p.swatches.light.accent) || '';
      const style = sd || sl ? ` style="--dot-d:${sd};--dot-l:${sl}"` : '';
      return `<button class="chip chip--btn pz-accent" type="button" data-pz-accent="${esc(p.id)}" aria-pressed="false"${style}><span class="pz-accent__dot" aria-hidden="true"></span>${esc(p.label)}<i>${esc(p.labelEn)}</i></button>`;
    })
    .join('\n');

  const motionButtons = motions
    .map(
      (p) =>
        `<button class="chip chip--btn pz-motion" type="button" data-pz-motion="${esc(p.id)}" aria-pressed="false">${esc(p.label)}<i>${esc(p.labelEn)} · ${esc(p.dur4)}</i></button>`,
    )
    .join('\n');

  const swatch = (key) =>
    `<span class="pz-swatch"><i style="background:var(--v-${key})"></i><code>--v-${key}</code><b data-hex="${key}">—</b></span>`;

  const content = `<main class="wrap pz">
  <header class="pz__head">
    <p class="eyebrow">presets</p>
    <h1 class="section-title">选一套，整页一起换</h1>
    <p class="pz__lead">颜色预设 × 强调色预设 × 动效预设，三层正交叠加，共 ${colors.length * accents.length * motions.length} 种组合，每套都过 WCAG AA 门禁。点选任意一项，下面所有控件、色值读数与接入代码都会实时跟随——这就是「令牌即契约」。</p>
  </header>

  <section class="pz-sec" aria-labelledby="pz-colors-h">
    <div class="pz-sec__head">
      <h2 id="pz-colors-h">颜色预设</h2>
      <p>整套色板一起换：背景、卡片、描边、文字与默认强调色，每套都有深、浅两份。</p>
    </div>
    <div class="pz-colors" role="group" aria-label="颜色预设">
${colorCards}
    </div>
  </section>

  <section class="pz-sec" aria-labelledby="pz-accents-h">
    <div class="pz-sec__head">
      <h2 id="pz-accents-h">强调色预设</h2>
      <p>只覆盖 <code>--v-accent</code>、<code>--v-accent-ink</code>、<code>--v-accent-2</code>，可叠在任意色板上。</p>
    </div>
    <div class="pz-accents" role="group" aria-label="强调色预设">
${accentButtons}
    </div>
  </section>

  <section class="pz-sec" aria-labelledby="pz-motion-h">
    <div class="pz-sec__head">
      <h2 id="pz-motion-h">动效预设</h2>
      <p>同一套曲线，三种节奏：时长与错开间距整体缩放，系统的低动效偏好永远优先。</p>
    </div>
    <div class="pz-motions" role="group" aria-label="动效预设">
${motionButtons}
    </div>
    <div class="pz-replay">
      <div class="pz-track" aria-hidden="true"><span class="pz-track__dot"></span></div>
      <button class="btn btn--sm" type="button" id="pz-replay">重播</button>
      <span class="pz-dur" id="pz-motion-note"></span>
    </div>
  </section>

  <section class="pz-sec" aria-labelledby="pz-preview-h">
    <div class="pz-sec__head">
      <h2 id="pz-preview-h">实时预览</h2>
      <p>下面都是真浏览器算出来的令牌值，不是示意图。</p>
    </div>
    <div class="pz-demo">
      <div>
        <p class="pz-demo__label">按钮与标签</p>
        <div class="pz-demo__row">
          <button class="btn btn--primary" type="button">主操作</button>
          <button class="btn" type="button">次要操作</button>
          <span class="chip chip--btn is-active">已选标签</span>
          <span class="chip">中性标签</span>
        </div>
        <p class="pz-demo__label">强调色填充</p>
        <div class="pz-demo__bar" aria-hidden="true"></div>
        <p class="pz-demo__label">当前色值</p>
        <div class="pz-swatches">
          ${['bg', 'surface', 'border', 'text', 'accent', 'accent-2'].map(swatch).join('\n          ')}
        </div>
      </div>
    </div>
  </section>

  <section class="pz-sec" aria-labelledby="pz-code-h">
    <div class="pz-sec__head">
      <h2 id="pz-code-h">怎么接进项目</h2>
      <p>按序引入令牌与三份预设，在 <code>&lt;html&gt;</code> 上声明属性；什么都不加时等于默认组合，零漂移。</p>
    </div>
    <div class="pz-code">
      <div class="pz-code__bar">
        <span class="pz-code__label">当前组合</span>
        <button class="btn btn--sm" type="button" data-copy-target="pz-code">复制</button>
      </div>
      <pre class="pz-code__pre" tabindex="0"><code id="pz-code"></code></pre>
    </div>
    <div class="pz-cli">
      <span class="pz-code__label">CLI</span>
      <code id="pz-cli"></code>
    </div>
  </section>
</main>`;

  const script = `<script>
(function () {
  var root = document.documentElement;
  var catalog = window.VELA_PRESETS || { default: {}, color: [], accent: [], motion: [] };
  var state = {
    color: (catalog.default && catalog.default.color) || 'electrolime',
    accent: (catalog.default && catalog.default.accent) || 'theme',
    motion: (catalog.default && catalog.default.motion) || 'signature',
  };
  function find(kind, id) {
    var list = catalog[kind] || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  var params = new URLSearchParams(window.location.search);
  ['color', 'accent', 'motion'].forEach(function (kind) {
    var hit = find(kind, params.get(kind));
    if (hit) state[kind] = hit.id;
  });

  var els = {
    color: Array.prototype.slice.call(document.querySelectorAll('.pz-color')),
    accent: Array.prototype.slice.call(document.querySelectorAll('.pz-accent')),
    motion: Array.prototype.slice.call(document.querySelectorAll('.pz-motion')),
  };
  var track = document.querySelector('.pz-track');
  var dot = track ? track.querySelector('.pz-track__dot') : null;

  function readToken(name) {
    return getComputedStyle(root).getPropertyValue(name).trim();
  }

  function refreshSwatches() {
    var keys = ['bg', 'surface', 'border', 'text', 'accent', 'accent-2'];
    for (var i = 0; i < keys.length; i++) {
      var out = document.querySelector('[data-hex="' + keys[i] + '"]');
      if (out) out.textContent = readToken('--v-' + keys[i]).toUpperCase();
    }
  }

  function replay() {
    if (!track || !dot) return;
    dot.style.transition = 'none';
    dot.style.transform = 'translateX(0)';
    void dot.offsetWidth;
    dot.style.transition = '';
    var dist = Math.max(0, track.clientWidth - dot.offsetWidth - 10);
    dot.style.transform = 'translateX(' + dist + 'px)';
  }

  function refreshCode() {
    var code = document.getElementById('pz-code');
    var cli = document.getElementById('pz-cli');
    if (code) {
      code.textContent = [
        "@import './vela/vela-tokens.css';",
        "@import './vela/presets/colors/" + state.color + ".css';",
        "@import './vela/presets/accents/" + state.accent + ".css';",
        "@import './vela/presets/motion/" + state.motion + ".css';",
        '',
        '<html data-preset="' + state.color + '" data-accent="' + state.accent + '" data-motion-preset="' + state.motion + '">',
      ].join('\\n');
    }
    if (cli) {
      cli.textContent = 'node packages/cli/bin/vela.mjs init --preset ' + state.color + ' --accent ' + state.accent + ' --motion ' + state.motion;
    }
  }

  function setPressed(kind) {
    var attr = kind === 'color' ? 'data-color' : kind === 'accent' ? 'data-pz-accent' : 'data-pz-motion';
    els[kind].forEach(function (el) {
      var on = el.getAttribute(attr) === state[kind];
      el.classList.toggle('is-active', on);
      el.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function apply() {
    root.setAttribute('data-preset', state.color);
    root.setAttribute('data-accent', state.accent);
    root.setAttribute('data-motion-preset', state.motion);
    ['color', 'accent', 'motion'].forEach(setPressed);
    refreshCode();
    refreshSwatches();
    var note = document.getElementById('pz-motion-note');
    var cur = find('motion', state.motion);
    if (note && cur) note.textContent = '--v-dur-4 = ' + cur.dur4 + ' · stagger = ' + cur.stagger;
  }

  function writeUrl() {
    try {
      var url = new URL(window.location.href);
      url.searchParams.set('color', state.color);
      url.searchParams.set('accent', state.accent);
      url.searchParams.set('motion', state.motion);
      window.history.replaceState(null, '', url.pathname + url.search);
    } catch (err) {}
  }

  document.addEventListener('click', function (event) {
    var btn = event.target.closest ? event.target.closest('button') : null;
    if (!btn) return;
    if (btn.classList.contains('pz-color')) {
      state.color = btn.getAttribute('data-color');
    } else if (btn.classList.contains('pz-accent')) {
      state.accent = btn.getAttribute('data-pz-accent');
    } else if (btn.classList.contains('pz-motion')) {
      state.motion = btn.getAttribute('data-pz-motion');
    } else if (btn.id === 'pz-replay') {
      replay();
      return;
    } else {
      return;
    }
    apply();
    writeUrl();
    if (btn.classList.contains('pz-motion')) replay();
  });

  if (window.MutationObserver) {
    new MutationObserver(refreshSwatches).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  }

  apply();
  replay();
})();
<\/script>`;

  return layout({
    title: `主题预设 · ${SITE.name}`,
    description: 'Vela UI 主题预设画廊：3 套色板 × 7 种强调色 × 3 种动效，点选实时预览并复制接入代码。',
    root,
    content,
    page: 'presets',
    path: 'presets.html',
    head,
    scripts: script,
  });
}

/* ----------------------------------------------------------------- blocks */

function blocksPage() {
  const cards = blocks
    .map((b) => {
      const { slug, meta } = b;
      const uses = meta.uses || [];
      return `<article class="card card--block">
  <div class="card__preview card__preview--block">
    <iframe class="card__frame card__frame--block" src="./demos/blocks/${slug}.html" data-demo="blocks/${slug}" loading="lazy" title="${esc(meta.title)} 区块预览，可直接操作" tabindex="-1"></iframe>
    <span class="card__hint" aria-hidden="true">可直接交互</span>
  </div>
  <a class="card__meta" href="./blocks/${slug}.html" aria-label="查看 ${esc(meta.title)} 区块详情与源码">
    <span class="card__title">${esc(meta.title)} <em>${esc(meta.titleZh)}</em></span>
    <span class="card__uses">组合 ${uses.length} 个组件 · ${esc(uses.join(' · '))}</span>
    <span class="card__row">
      <span class="chip">${uses.length} 组件</span>
      <span class="mono card__size">${kb(b.cssGzip)}${b.js ? ` + ${kb(b.jsGzip)} js` : ''}</span>
      <span class="card__go" aria-hidden="true">详情 →</span>
    </span>
  </a>
</article>`;
    })
    .join('\n');

  const sample = blocks[0] ? blocks[0].slug : '<name>';
  const content = `<main class="wrap pg blocks-page">
  <header class="pg__head">
    <p class="eyebrow">blocks · ${blocks.length}</p>
    <h1 class="section-title">场景区块</h1>
    <p class="pg__lead">把现有组件装配成可以直接粘走的整页版块：只多一层布局 CSS 和几十行渐进增强脚本，组件本身一行不改。用 <code>npx ${SITE.cliPkg} add --block &lt;name&gt;</code> 连用到的组件一次装齐。</p>
  </header>

  <div class="grid grid--blocks">
    ${cards || '<p class="grid-empty">还没有区块。</p>'}
  </div>

  <section class="install__card blocks-page__install" aria-label="安装区块">
    <div class="install__copy">
      <p class="eyebrow">install</p>
      <h2 class="section-title">一条命令，连依赖一起装</h2>
      <p>区块只做组合：组件照常是组件，区块自己多一份布局 CSS、一份增强脚本和一段 HTML 片段。</p>
    </div>
    <div class="install__code">
      <div class="code-row"><span class="code-row__label">vela cli</span><code>npx ${SITE.cliPkg} add --block ${sample}</code></div>
      <div class="code-row"><span class="code-row__label">shadcn</span><code>npx shadcn@latest add https://qqq80.github.io/vela-ui/r/blocks/${sample}.json</code></div>
      <div class="code-row"><span class="code-row__label">import</span><code>@import './vela/blocks/${sample}/${sample}.css';</code></div>
    </div>
  </section>
</main>`;

  return layout({
    title: `Blocks · ${SITE.name}`,
    description: 'Vela UI 场景区块：由现有组件组合而成的整页版块，一条命令连依赖组件一起安装。',
    root: './',
    content,
    page: 'blocks',
    path: 'blocks.html',
  });
}

function blockDetailPage(b) {
  const { slug, meta } = b;
  const uses = meta.uses || [];
  const height = meta.previewHeight || 720;
  const usedChips = uses
    .map((u) => {
      const comp = components.find((c) => c.slug === u);
      return `<a class="chip" href="../components/${u}.html">${esc(comp ? comp.meta.title : u)}</a>`;
    })
    .join('');
  const presetText = meta.presets
    ? `${meta.presets.color} · ${meta.presets.accent} · ${meta.presets.motion}`
    : '任意组合';
  const presetChips = meta.presets
    ? Object.entries(meta.presets)
        .map(([kind, id]) => `<span class="chip"><span class="mono">${esc(kind)}</span> ${esc(id)}</span>`)
        .join('')
    : '<span class="block__hint">任意颜色 × 强调色 × 动效预设</span>';
  const tokenChips = b.tokens.map((t) => `<code class="tok">${esc(t)}</code>`).join('');
  const tabDefs = [
    ['html', 'HTML', b.html, 'html'],
    ['css', 'CSS', b.css, 'css'],
    ...(b.js ? [['js', 'JS', b.js, 'js']] : []),
  ];
  const tabs = tabDefs
    .map(
      ([key, label], i) =>
        `<button class="codetabs__tab${i === 0 ? ' is-active' : ''}" type="button" role="tab" aria-selected="${i === 0}" data-tab="${key}">${label}</button>`,
    )
    .join('');
  const panes = tabDefs
    .map(
      ([key, , code, lang], i) =>
        `<div class="codetab" data-pane="${key}"${i === 0 ? '' : ' hidden'}>
            <button class="code-copy" type="button" data-copy-target="pane-${slug}-${key}">复制</button>
            <pre class="code" tabindex="0"><code id="pane-${slug}-${key}">${highlight(code, lang)}</code></pre>
          </div>`,
    )
    .join('\n          ');

  const installCmd = `npx ${SITE.cliPkg} add --block ${slug}`;
  const content = `<main class="wrap detail">
  <nav class="crumb" aria-label="面包屑">
    <a href="../blocks.html">Blocks</a><span>/</span><b>${esc(meta.title)}</b>
  </nav>

  <header class="detail__head">
    <div class="detail__heading">
      <p class="eyebrow">block · ${slug}</p>
      <h1 class="detail__title">${esc(meta.title)} <em>${esc(meta.titleZh)}</em></h1>
      <p class="detail__lead">${esc(meta.description)}</p>
      <p class="detail__lead-en">${esc(meta.descriptionEn)}</p>
    </div>
    <dl class="detail__specs">
      <div><dt>布局 CSS gzip</dt><dd>${kb(b.cssGzip)}</dd></div>
      <div><dt>增强 JS gzip</dt><dd>${b.js ? kb(b.jsGzip) : '—'}</dd></div>
      <div><dt>组合组件</dt><dd>${uses.length}</dd></div>
      <div><dt>推荐预设</dt><dd>${esc(presetText)}</dd></div>
    </dl>
  </header>

  <section class="preview" aria-label="实时预览">
    <div class="preview__bar">
      <span class="preview__tag"><span class="dot dot--live"></span>live preview</span>
      <div class="preview__actions">
        <button class="preview__btn" type="button" data-replay>重播</button>
        <button class="preview__btn" type="button" data-motion-toggle aria-pressed="false">减弱动效</button>
        <a class="preview__btn" href="../demos/blocks/${slug}.html" target="_blank" rel="noreferrer">新窗口 ↗</a>
      </div>
    </div>
    <div class="preview__stage">
      <iframe class="preview__frame" id="preview-frame" style="height:${height}px" src="../demos/blocks/${slug}.html?theme=dark" data-demo="blocks/${slug}" title="${esc(meta.title)} 实时预览"></iframe>
    </div>
  </section>

  <div class="detail__cols">
    <div class="detail__main">
      <section class="block">
        <h2 class="block__title">安装区块</h2>
        <div class="code-row code-row--wide">
          <code>${installCmd}</code>
          <button class="code-row__copy" type="button" data-copy="${installCmd}">复制</button>
        </div>
        <p class="block__hint">一条命令装上区块本体与 <code>meta.uses</code> 里的 ${uses.length} 个组件；也可以走 shadcn：<code>npx shadcn@latest add https://qqq80.github.io/vela-ui/r/blocks/${slug}.json</code></p>
      </section>

      <section class="block">
        <div class="codetabs" data-codetabs>
          <div class="codetabs__nav" role="tablist" aria-label="区块源码">${tabs}</div>
          ${panes}
        </div>
      </section>

      <section class="block">
        <h2 class="block__title">接入顺序</h2>
        <div class="code-row code-row--wide"><code>tokens.css → ${uses.map((u) => `${u}.css`).join(' → ')} → blocks/${slug}/${slug}.css</code></div>
        <p class="block__hint">把 <code>${slug}.html</code> 里的 <code>&lt;section&gt;</code> 片段粘进页面即可${b.js ? `，并在页面底部加载 <code>${slug}.js</code>（无框架依赖、可重复执行）` : ''}；即使脚本没加载，版块内容与样式仍然完整可读。</p>
      </section>

      <section class="block">
        <h2 class="block__title">无障碍</h2>
        <p class="callout">${esc(meta.a11y)}</p>
      </section>
    </div>

    <aside class="detail__side">
      <section class="block">
        <h2 class="block__title">用到的组件 <span class="count">${uses.length}</span></h2>
        <div class="chips">${usedChips}</div>
      </section>
      <section class="block">
        <h2 class="block__title">推荐预设</h2>
        <div class="chips">${presetChips}</div>
        <p class="block__hint">在 <code>&lt;html&gt;</code> 上声明 <code>data-preset</code> / <code>data-accent</code> / <code>data-motion-preset</code> 后生效，区块会自动跟随。</p>
      </section>
      <section class="block">
        <h2 class="block__title">用到的令牌 <span class="count">${b.tokens.length}</span></h2>
        <div class="toks">${tokenChips || '<span class="block__hint">—</span>'}</div>
      </section>
      <section class="block">
        <h2 class="block__title">文件</h2>
        <ul class="filelist">
          <li><code>vela/blocks/${slug}/${slug}.html</code></li>
          <li><code>vela/blocks/${slug}/${slug}.css</code></li>
          ${b.js ? `<li><code>vela/blocks/${slug}/${slug}.js</code></li>` : ''}
        </ul>
      </section>
    </aside>
  </div>
</main>`;

  return layout({
    title: `${meta.title}（${meta.titleZh}）· ${SITE.name} Block`,
    description: meta.description,
    root: '../',
    content,
    page: 'detail',
    path: `blocks/${b.slug}.html`,
  });
}

/* ----------------------------------------------------------------- design */

/** Minimal Markdown → HTML for DESIGN.md (headings, paragraphs, lists, tables, quotes, code). */
function mdToHtml(md) {
  const inline = (text) =>
    esc(text)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  const lines = md.replace(/\r\n?/g, '\n').split('\n');
  const out = [];
  let para = [];
  const flush = () => {
    if (para.length) {
      out.push(`<p>${inline(para.join(' '))}</p>`);
      para = [];
    }
  };
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      flush();
      i += 1;
      continue;
    }
    if (line.startsWith('```')) {
      flush();
      const buf = [];
      i += 1;
      while (i < lines.length && !lines[i].startsWith('```')) {
        buf.push(esc(lines[i]));
        i += 1;
      }
      i += 1;
      out.push(`<pre class="dg-pre"><code>${buf.join('\n')}</code></pre>`);
      continue;
    }
    const h = line.match(/^(#{2,4})\s+(.*)$/);
    if (h) {
      flush();
      const lvl = h[1].length;
      out.push(`<h${lvl}>${inline(h[2])}</h${lvl}>`);
      i += 1;
      continue;
    }
    if (line.startsWith('|')) {
      flush();
      const rows = [];
      while (i < lines.length && lines[i].startsWith('|')) {
        rows.push(lines[i]);
        i += 1;
      }
      const cells = (row) =>
        row
          .replace(/^\||\|$/g, '')
          .split('|')
          .map((c) => c.trim());
      const head = cells(rows[0]);
      const body = rows.slice(2).map(cells);
      const thead = `<thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join('')}</tr></thead>`;
      const tbody = `<tbody>${body.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody>`;
      out.push(`<div class="dg-table"><table>${thead}${tbody}</table></div>`);
      continue;
    }
    if (/^-\s+/.test(line)) {
      flush();
      const items = [];
      while (i < lines.length && /^-\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^-\s+/, ''));
        i += 1;
      }
      out.push(`<ul>${items.map((t) => `<li>${inline(t)}</li>`).join('')}</ul>`);
      continue;
    }
    if (line.startsWith('> ')) {
      flush();
      const buf = [];
      while (i < lines.length && lines[i].startsWith('> ')) {
        buf.push(lines[i].slice(2));
        i += 1;
      }
      out.push(`<blockquote>${inline(buf.join(' '))}</blockquote>`);
      continue;
    }
    if (line.trim() === '---') {
      flush();
      i += 1;
      continue;
    }
    para.push(line.trim());
    i += 1;
  }
  flush();
  return out.join('\n');
}

function designPage() {
  const root = './';
  const raw = readFileSync(join(ROOT, 'DESIGN.md'), 'utf8');
  const title = (raw.match(/^#\s+(.+)$/m) || [null, 'Vela UI · 设计语言基准'])[1];
  const body = mdToHtml(raw.replace(/^#\s+.+\n/, ''));
  const content = `<main class="wrap dg">
  <header class="dg__head">
    <p class="eyebrow">design language</p>
    <h1 class="section-title">${esc(title)}</h1>
    <p class="dg__src"><a href="${SITE.repo}/blob/main/DESIGN.md" target="_blank" rel="noreferrer">DESIGN.md ↗</a><span>·</span><a href="${SITE.repo}/blob/main/constraints.json" target="_blank" rel="noreferrer">constraints.json ↗</a><span>·</span><a href="${SITE.repo}/blob/main/scripts/check.mjs" target="_blank" rel="noreferrer">check.mjs ↗</a></p>
  </header>
  <article class="dg-prose">
${body}
  </article>
</main>`;
  return layout({
    title: `设计语言 · ${SITE.name}`,
    description: 'Vela UI 的设计语言基准：气质、颜色角色、字体纪律、表面层级、交互四态、构图、动效决策表与反模式清单。',
    root,
    content,
    page: 'design',
    path: 'design.html',
  });
}

/* ---------------------------------------------------------------- llms.txt */

function llmsTxt() {
  const lines = [];
  lines.push('# Vela UI');
  lines.push('');
  lines.push('> Framework-agnostic, token-driven motion UI kit. Components ship as plain CSS + a thin progressive-enhancement script + React, Vue 3 and Svelte 5 wrappers. Every duration, easing, distance, blur and scale comes from CSS custom properties in tokens.css.');
  lines.push('');
  lines.push(`Version: ${SITE.version} · License: MIT · Repo: ${SITE.repo}`);
  lines.push('');
  lines.push('## Install a component');
  lines.push('');
  lines.push('```bash');
  lines.push(`npx ${SITE.cliPkg} add <name>                    # React: css + jsx`);
  lines.push(`npx ${SITE.cliPkg} add <name> --framework vue     # Vue 3 SFC`);
  lines.push(`npx ${SITE.cliPkg} add <name> --framework svelte  # Svelte 5 component`);
  lines.push(`npx shadcn@latest add https://qqq80.github.io/vela-ui/r/<name>.json`);
  lines.push('```');
  lines.push('');
  lines.push(`> Before \`${SITE.cliPkg}\` is published to npm, run the zero-dependency CLI from a repo clone: \`node packages/cli/bin/vela.mjs add <name>\`.`);
  lines.push('');
  lines.push('Always import tokens first: `@import "./vela-tokens.css";`');
  lines.push('');
  lines.push('Presets (orthogonal, import after tokens.css): `/r/presets/colors/<id>.css` — electrolime | paper-ink | noir-neon; `/r/presets/accents/<id>.css` — theme (follows color) | lime | ocean | rose | amber | violet | teal; `/r/presets/motion/<id>.css` — signature | crisp | ceremonial. Set `data-preset`, `data-accent` and `data-motion-preset` on `<html>`. Accent presets override `--v-accent`, `--v-accent-ink` and `--v-accent-2` on top of any color preset. Catalog: `/r/presets/index.json`; design-tool adapter: `/r/figma-variables.json`. Run `vela init --preset <color> --accent <accent> --motion <motion>` to install selected presets.');
  lines.push('- /presets.html — interactive preset gallery: pick color × accent × motion, live preview and copy-ready snippet.');
  lines.push('');
  lines.push('## MCP server');
  lines.push('');
  lines.push('`packages/mcp/bin/vela-mcp.mjs` — stdio MCP server (zero runtime dependencies) exposing tools: `search_components`, `get_component`, `list_blocks`, `get_block`, `list_presets`, `get_tokens`. Point your agent MCP config at `node packages/mcp/bin/vela-mcp.mjs`.');
  lines.push('');
  lines.push('## Design language');
  lines.push('');
  lines.push('- /design.html — the design language rendered from DESIGN.md: atmosphere, color roles, typography, surfaces, interaction states, layout, motion decision table, anti-patterns.');
  lines.push('- Hard rules enforced by `npm run check`: clickable components need `:hover`, `:active` and `:focus-visible` / `:focus-within`; `transition` never uses `linear` (looping `animation` and discrete `visibility` / `display` are exempt); no raw millisecond durations or `cubic-bezier()` in component CSS; every component keeps a reduced-motion guard.');
  lines.push('');
  lines.push('## Components');
  lines.push('');
  for (const c of components) {
    lines.push(`- **${c.slug}** (${c.meta.category} / ${CATEGORIES[c.meta.category].zh}) — ${c.meta.title}（${c.meta.titleZh}）: ${c.meta.descriptionEn || c.meta.description}`);
    lines.push(`  - variants: ${(c.meta.variants || []).join(', ')} · css gzip ${kb(c.cssGzip)}${c.core ? ` · core js gzip ${kb(c.coreGzip)}` : ''} · wrappers: react ${kb(c.jsxGzip)}, vue ${kb(c.vueGzip)}, svelte ${kb(c.svelteGzip)} · deps: ${(c.meta.deps || []).length ? c.meta.deps.join(', ') : 'none'}`);
    lines.push(`  - registry: /r/${c.slug}.json · preview: /demos/${c.slug}.html`);
  }
  lines.push('');
  lines.push('## Blocks');
  lines.push('');
  lines.push('Scene sections composed from the components above. Install a block and its component dependencies together: `npx @vela-ui/cli add --block <name>`. Layout CSS stays under 4 KB gzip and only uses `--v-*` tokens; `block.js` is optional progressive enhancement.');
  lines.push('');
  for (const b of blocks) {
    lines.push(`- **${b.slug}**（${b.meta.titleZh}）: ${b.meta.descriptionEn || b.meta.description}`);
    lines.push(`  - uses: ${(b.meta.uses || []).join(', ')} · css gzip ${kb(b.cssGzip)}${b.js ? ` · js gzip ${kb(b.jsGzip)}` : ''} · registry: /r/blocks/${b.slug}.json · preview: /demos/blocks/${b.slug}.html · docs: /blocks/${b.slug}.html`);
  }
  lines.push('');
  lines.push('## Conventions');
  lines.push('');
  lines.push('- Class prefix: `v-` (e.g. `.v-toggle`, `.v-spot`).');
  lines.push('- State and variants are expressed with data attributes: `data-variant`, `data-size`, `data-state`, `data-theme="light"`.');
  lines.push('- Motion tokens: `--v-dur-1..4`, `--v-ease-out`, `--v-ease-spring`, `--v-ease-in-out`, `--v-ease-in`, `--v-dist-1..4`, `--v-blur-1..3`, `--v-scale-1..3`, `--v-stagger`.');
  lines.push('- Reduced motion: tokens collapse all durations to 1ms under `prefers-reduced-motion: reduce`; each component also keeps an explicit guard.');
  lines.push('- Do not hardcode durations or cubic-bezier values when editing a component; use tokens.');
  lines.push('');
  lines.push('## Pages');
  lines.push('');
  lines.push('- /index.html — catalog');
  lines.push('- /blocks.html — scene blocks gallery');
  lines.push('- /blocks/<name>.html — block preview, HTML/CSS/JS source, used components, a11y notes');
  lines.push('- /design.html — design language (DESIGN.md)');
  lines.push('- /playground.html — live token playground');
  lines.push(`- /components/<name>.html — preview, CSS/HTML/React source, tokens used, a11y notes`);
  lines.push('');
  return lines.join('\n');
}

/* ------------------------------------------------------------------- write */

writeFileSync(join(DOCS, 'index.html'), homePage());
{
  // components pages
  components.forEach((c, i) => {
    writeFileSync(join(OUT_C, `${c.slug}.html`), detailPage(c, components[i - 1], components[i + 1]));
  });
}
writeFileSync(join(DOCS, 'playground.html'), playgroundPage());
writeFileSync(join(DOCS, 'presets.html'), presetsPage());
writeFileSync(join(DOCS, 'design.html'), designPage());
writeFileSync(join(DOCS, 'blocks.html'), blocksPage());
for (const b of blocks) {
  writeFileSync(join(OUT_B, `${b.slug}.html`), blockDetailPage(b));
}
writeFileSync(join(DOCS, 'llms.txt'), llmsTxt());

/* SEO: canonical sitemap + robots */
{
  const paths = [
    'index.html',
    ...components.map((c) => `components/${c.slug}.html`),
    'blocks.html',
    ...blocks.map((b) => `blocks/${b.slug}.html`),
    'playground.html',
    'presets.html',
    'design.html',
  ];
  const today = new Date().toISOString().slice(0, 10);
  const urls = paths
    .map((p) => `  <url>\n    <loc>${new URL(p, SITE.url).href}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`)
    .join('\n');
  writeFileSync(join(DOCS, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
  writeFileSync(join(DOCS, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${new URL('sitemap.xml', SITE.url).href}\n`);
}

const totalCss = components.reduce((sum, c) => sum + c.cssGzip, 0);
console.log(`[site] ${components.length} components · ${blocks.length} blocks · total CSS gzip ${kb(totalCss)}`);
console.log(`[site] pages: index.html, ${components.length} detail pages, blocks.html, ${blocks.length} block pages, playground.html, presets.html, design.html, llms.txt, sitemap.xml, robots.txt, r/*.json`);
