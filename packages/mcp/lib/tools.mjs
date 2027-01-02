/**
 * tools.mjs — Vela UI registry 的数据访问与 MCP 工具实现（零依赖）。
 * 只读取仓库文件，不联网、不执行外部命令。
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');

const readJson = (file, fallback = null) => {
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    return fallback;
  }
};

export function listComponents(root = REPO_ROOT) {
  const reg = join(root, 'registry');
  if (!existsSync(reg)) return [];
  return readdirSync(reg, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith('_'))
    .map((d) => {
      const meta = readJson(join(reg, d.name, 'meta.json'));
      return meta ? { name: meta.name || d.name, ...meta } : null;
    })
    .filter(Boolean)
    .sort((a, b) => (a.order ?? 999) - (b.order ?? 999) || a.name.localeCompare(b.name));
}

export function listBlocks(root = REPO_ROOT) {
  const blocksDir = join(root, 'blocks');
  if (!existsSync(blocksDir)) return [];
  return readdirSync(blocksDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => {
      const meta = readJson(join(blocksDir, d.name, 'meta.json'));
      return meta ? { name: meta.name || d.name, ...meta } : null;
    })
    .filter(Boolean)
    .sort((a, b) => (a.order ?? 999) - (b.order ?? 999) || a.name.localeCompare(b.name));
}

export function getPresets(root = REPO_ROOT) {
  return readJson(join(root, 'packages', 'tokens', 'presets.json'), null);
}

function componentFiles(root, name) {
  const dir = join(root, 'registry', name);
  return {
    meta: join(dir, 'meta.json'),
    css: join(dir, `${name}.css`),
    react: join(dir, `${name}.jsx`),
    vue: join(dir, `${name}.vue`),
    svelte: join(dir, `${name}.svelte`),
    core: join(dir, `${name}.js`),
    demo: join(dir, 'demo.html'),
  };
}

const FRAMEWORK_KEYS = { react: 'react', jsx: 'react', vue: 'vue', svelte: 'svelte' };

/** 训练数据里常见的框架/语言名归一成读取键 */
function normalizeInclude(include, framework) {
  const set = new Set();
  const push = (x) => {
    const k = FRAMEWORK_KEYS[String(x).toLowerCase()] || String(x).toLowerCase();
    if (k === 'all') {
      for (const kk of ['meta', 'css', 'react', 'vue', 'svelte', 'core', 'demo']) set.add(kk);
    } else set.add(k);
  };
  for (const x of include || []) push(x);
  if (framework) push(framework);
  if (!set.size) {
    set.add('meta');
    set.add('css');
  }
  return set;
}

export const TOOLS = [
  {
    name: 'search_components',
    description:
      'Search Vela UI components by keyword, category or tag. Returns name, title, category, one-line description and tags. Use get_component to fetch source.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Keyword matched against name, titles, descriptions and tags (Chinese or English).' },
        category: { type: 'string', enum: ['micro', 'text', 'overlay', 'surface', 'motion'], description: 'Filter by category.' },
        tag: { type: 'string', description: 'Filter by exact tag (e.g. form, overlay, navigation).' },
        limit: { type: 'number', description: 'Max results (default 20, capped at the catalog size).' },
      },
    },
  },
  {
    name: 'get_component',
    description:
      'Fetch a Vela UI component: meta (variants, deps, a11y notes), CSS and framework wrappers. Copy the source into the project and keep the tokens; no runtime dependency.',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'Component slug, e.g. "toggle-switch".' },
        framework: { type: 'string', enum: ['react', 'vue', 'svelte'], description: 'Optional: include only this framework wrapper.' },
        include: {
          type: 'array',
          items: { type: 'string', enum: ['meta', 'css', 'react', 'vue', 'svelte', 'core', 'demo', 'all'] },
          description: 'Parts to include. Default ["meta", "css"]. Use ["all"] or list parts explicitly.',
        },
      },
      required: ['name'],
    },
  },
  {
    name: 'list_blocks',
    description: 'List Vela UI scene blocks (composed sections such as pricing-card, auth-screen) with description, used components and preset hints.',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'get_block',
    description: 'Fetch a Vela UI block: meta, block.html, block.css and optional block.js.',
    inputSchema: {
      type: 'object',
      properties: { name: { type: 'string', description: 'Block slug, e.g. "pricing-card".' } },
      required: ['name'],
    },
  },
  {
    name: 'list_presets',
    description: 'List orthogonal presets: color palettes, accent presets and motion presets, with the default combination.',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'get_tokens',
    description: 'Return the Vela UI design tokens CSS (--v-* custom properties for dark and light themes, motion durations and easings).',
    inputSchema: { type: 'object', properties: {} },
  },
];

export function callTool(name, args = {}, root = REPO_ROOT) {
  switch (name) {
    case 'search_components': {
      const q = (args.query || '').trim().toLowerCase();
      const cat = args.category;
      const tag = args.tag;
      const catalogSize = listComponents(root).length;
      const limit = Math.max(1, Math.min(catalogSize, Number(args.limit) || 20));
      const hits = listComponents(root)
        .filter((c) => !cat || c.category === cat)
        .filter((c) => !tag || (Array.isArray(c.tags) && c.tags.includes(tag)))
        .filter((c) => {
          if (!q) return true;
          const hay = [c.name, c.title, c.titleZh, c.description, c.descriptionEn, ...(c.tags || [])].join(' ').toLowerCase();
          return hay.includes(q);
        })
        .slice(0, limit)
        .map((c) => ({
          name: c.name,
          title: c.title,
          titleZh: c.titleZh,
          category: c.category,
          description: c.description,
          tags: c.tags || [],
        }));
      return { total: hits.length, components: hits };
    }

    case 'get_component': {
      const name = String(args.name || '').trim();
      const files = componentFiles(root, name);
      if (!name || !existsSync(files.meta)) {
        return { error: `未找到组件「${name}」。可先用 search_components 查可用组件。` };
      }
      const wanted = normalizeInclude(args.include, args.framework);
      const meta = readJson(files.meta);
      const out = { name, meta };
      const add = (key, file) => {
        if (existsSync(file)) out[key] = readFileSync(file, 'utf8');
      };
      if (wanted.has('meta')) add('metaRaw', files.meta);
      if (wanted.has('css')) add('css', files.css);
      if (wanted.has('react')) add('react', files.react);
      if (wanted.has('vue')) add('vue', files.vue);
      if (wanted.has('svelte')) add('svelte', files.svelte);
      if (wanted.has('core')) add('core', files.core);
      if (wanted.has('demo')) add('demo', files.demo);
      out.filesIncluded = [...wanted];
      return out;
    }

    case 'list_blocks': {
      const blocks = listBlocks(root).map((b) => ({
        name: b.name,
        title: b.title,
        titleZh: b.titleZh,
        description: b.description,
        uses: b.uses || [],
        presets: b.presets || null,
      }));
      return { total: blocks.length, blocks };
    }

    case 'get_block': {
      const name = String(args.name || '').trim();
      const dir = join(root, 'blocks', name);
      const metaFile = join(dir, 'meta.json');
      if (!name || !existsSync(metaFile)) {
        return { error: `未找到区块「${name}」。可先用 list_blocks 查可用区块。` };
      }
      const out = { name, meta: readJson(metaFile) };
      for (const [key, file] of [
        ['html', join(dir, 'block.html')],
        ['css', join(dir, 'block.css')],
        ['js', join(dir, 'block.js')],
      ]) {
        if (existsSync(file)) out[key] = readFileSync(file, 'utf8');
      }
      return out;
    }

    case 'list_presets': {
      const p = getPresets(root);
      if (!p) return { error: '未找到 packages/tokens/presets.json。' };
      return {
        default: p.default,
        color: p.color,
        accent: p.accent,
        motion: p.motion,
        usage: '<html data-preset="color" data-accent="accent" data-motion-preset="motion">',
      };
    }

    case 'get_tokens': {
      const candidates = [
        ['css', join(root, 'packages', 'tokens', 'dist', 'tokens.css')],
        ['css', join(root, 'packages', 'tokens', 'dist', 'tailwind.css')],
        ['css', join(root, 'apps', 'docs', 'assets', 'vela-tokens.css')],
        ['json', join(root, 'packages', 'tokens', 'tokens.json')],
      ];
      for (const [format, file] of candidates) {
        if (existsSync(file)) return { format, tokens: readFileSync(file, 'utf8') };
      }
      return { error: '未找到令牌产物（先运行 npm run build:tokens）。' };
    }

    default:
      return { error: `未知工具：${name}` };
  }
}
