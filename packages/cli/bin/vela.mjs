#!/usr/bin/env node
// Vela UI CLI — zero-dependency. Reads registry items (local apps/docs/r or remote) and copies source into your project.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const VERSION = '0.10.0';
const HERE = dirname(fileURLToPath(import.meta.url));
const LOCAL_REG = join(HERE, '..', '..', '..', 'apps', 'docs', 'r');
const REMOTE_REG = 'https://qqq80.github.io/vela-ui/r';

const args = process.argv.slice(2);
const BOOLEAN_FLAGS = new Set(['force', 'all', 'help', 'version', 'css-only', 'list']);
const flags = {};
const positional = [];
for (let i = 0; i < args.length; i += 1) {
  const arg = args[i];
  if (arg.startsWith('--')) {
    const key = arg.slice(2);
    const next = args[i + 1];
    if (!BOOLEAN_FLAGS.has(key) && next && !next.startsWith('--')) {
      flags[key] = next;
      i += 1;
    } else {
      flags[key] = true;
    }
  } else {
    positional.push(arg);
  }
}

const registry = flags.registry || process.env.VELA_REGISTRY || (existsSync(LOCAL_REG) ? LOCAL_REG : REMOTE_REG);
const isRemote = /^https?:\/\//.test(registry);

const color = process.stdout.isTTY && !process.env.NO_COLOR;
const c = {
  dim: (s) => (color ? `\x1b[2m${s}\x1b[0m` : s),
  bold: (s) => (color ? `\x1b[1m${s}\x1b[0m` : s),
  green: (s) => (color ? `\x1b[32m${s}\x1b[0m` : s),
  red: (s) => (color ? `\x1b[31m${s}\x1b[0m` : s),
  accent: (s) => (color ? `\x1b[38;5;191m${s}\x1b[0m` : s),
};

async function readJson(path) {
  if (isRemote) {
    const res = await fetch(`${registry}/${path}`);
    if (!res.ok) throw new Error(`registry responded ${res.status} for ${path}`);
    return res.json();
  }
  return JSON.parse(readFileSync(join(registry, path), 'utf8'));
}

async function readText(path) {
  if (isRemote) {
    const res = await fetch(`${registry}/${path}`);
    if (!res.ok) throw new Error(`registry responded ${res.status} for ${path}`);
    return res.text();
  }
  return readFileSync(join(registry, path), 'utf8');
}

function kb(n) {
  return `${(n / 1024).toFixed(1)} KB`;
}

function help() {
  console.log(`
${c.accent('Vela UI')} ${c.dim(`v${VERSION}`)} — copy the source, keep the tokens

${c.bold('Usage')}
  vela <command> [options]

${c.bold('Commands')}
  list                         List all components
  search <query>               Search by name, title, description or tag
  add <name...>                Copy component source into your project
  add --all                    Copy every component
  add --block <name>           Copy a scene block plus every component it uses
  tokens                       Write tokens.css into your project
  preset --list                List color, accent and motion presets
  init                         Write vela.config.json, tokens + selected presets

${c.bold('Options')}
  --preset <id>                Color preset for init (default: electrolime)
  --accent <id>                Accent preset for init (default: theme, i.e. follow color)
  --motion <id>                Motion preset for init (default: signature)
  --dir <path>                 Base directory (default: src/components)
  --framework <name>           react (default) · vue · svelte · css · all
  --css-only                   Shorthand for --framework css
  --force                      Overwrite existing files
  --registry <url|dir>         Override registry location
  -h, --help                   Show this help
  -v, --version                Print version

${c.bold('Examples')}
  npx @vela-ui/cli add toggle-switch
  npx @vela-ui/cli add spotlight-card --framework vue
  npx @vela-ui/cli add tilt-card --framework svelte --dir src/lib
  npx @vela-ui/cli add --all --css-only
  npx @vela-ui/cli add --block pricing-card
  npx @vela-ui/cli preset --list
  npx @vela-ui/cli init --preset paper-ink --accent ocean --motion crisp --framework vue
`);
}

async function list(query) {
  const index = await readJson('index.json');
  const q = (query || '').toLowerCase();
  const items = index.items.filter((item) => {
    if (!q) return true;
    return [item.name, item.title, item.titleZh, item.description, item.descriptionEn, ...(item.tags || [])]
      .join(' ')
      .toLowerCase()
      .includes(q);
  });

  if (!items.length) {
    console.log(c.red(`No components match "${query}".`));
    return 1;
  }

  const pad = (s, n) => String(s).padEnd(n);
  console.log(`\n  ${pad('name', 18)} ${pad('category', 9)} ${pad('css gzip', 9)}  description`);
  console.log(`  ${'-'.repeat(78)}`);
  for (const item of items) {
    console.log(`  ${c.accent(pad(item.name, 18))} ${pad(item.category, 9)} ${pad(kb(item.cssGzip), 9)}  ${item.titleZh} · ${item.description.slice(0, 42)}…`);
  }
  console.log(`\n  ${items.length} of ${index.count} components · install: ${c.dim('npx @vela-ui/cli add <name>')}\n`);
  return 0;
}

function resolveFramework() {
  const baseDir = flags.dir || 'src/components';
  const framework = String(flags.framework || (flags['css-only'] ? 'css' : 'react')).toLowerCase();
  const allowed = ['react', 'vue', 'svelte', 'css', 'all'];
  if (!allowed.includes(framework)) {
    return { error: `Unknown framework "${framework}". Use one of: ${allowed.join(', ')}.` };
  }
  return { baseDir, framework, force: Boolean(flags.force) };
}

async function installComponents(targets, { baseDir, framework, force }) {
  let written = 0;
  let skipped = 0;

  for (const name of targets) {
    const item = await readJson(`${name}.json`);
    const files = item.files.filter((file) => file.path.endsWith('.css'));
    if (framework === 'react' || framework === 'all') {
      files.push(...item.files.filter((file) => !file.path.endsWith('.css')));
    } else {
      // The shared framework-agnostic core (e.g. motion components) is imported by every wrapper.
      files.push(...item.files.filter((file) => file.target.endsWith('/' + name + '.js')));
    }
    if (framework === 'vue' || framework === 'all') {
      if (item.meta?.wrappers?.vue) files.push(item.meta.wrappers.vue);
    }
    if (framework === 'svelte' || framework === 'all') {
      if (item.meta?.wrappers?.svelte) files.push(item.meta.wrappers.svelte);
    }
    for (const file of files) {
      const dest = join(baseDir, file.target);
      if (existsSync(dest) && !force) {
        console.log(`  ${c.dim('skip')}  ${dest} ${c.dim('(exists, use --force)')}`);
        skipped += 1;
        continue;
      }
      mkdirSync(dirname(dest), { recursive: true });
      writeFileSync(dest, file.content);
      console.log(`  ${c.green('add')}   ${dest} ${c.dim(`${kb(Buffer.byteLength(file.content))}`)}`);
      written += 1;
    }
    if (item.dependencies && item.dependencies.length) {
      console.log(`  ${c.dim('note')}  ${name} expects peer deps: ${item.dependencies.join(', ')}`);
    }
  }

  const tokensDest = join(baseDir, 'vela', 'vela-tokens.css');
  if (!existsSync(tokensDest) || force) {
    try {
      const tokens = await readText('tokens.css');
      mkdirSync(dirname(tokensDest), { recursive: true });
      writeFileSync(tokensDest, tokens);
      console.log(`  ${c.green('add')}   ${tokensDest}`);
      written += 1;
    } catch (error) {
      console.log(`  ${c.dim('note')}  could not write tokens.css (${error.message})`);
    }
  }

  return { written, skipped };
}

async function add(names) {
  if (flags.block) return addBlock(flags.block);

  const index = await readJson('index.json');
  const known = new Set(index.items.map((item) => item.name));
  const targets = names.includes('--all') || flags.all ? index.items.map((item) => item.name) : names;

  if (!targets.length) {
    console.log(c.red('Specify at least one component, or use --all.'));
    return 1;
  }

  const unknown = targets.filter((name) => !known.has(name));
  if (unknown.length) {
    console.log(c.red(`Unknown component(s): ${unknown.join(', ')}`));
    console.log(c.dim('Run `vela list` to see what is available.'));
    return 1;
  }

  const cfg = resolveFramework();
  if (cfg.error) {
    console.log(c.red(cfg.error));
    return 1;
  }
  const { written, skipped } = await installComponents(targets, cfg);

  console.log(`\n  ${c.green(`${written} file(s) written`)}, ${skipped} skipped.`);
  console.log(`  ${c.dim('Import tokens once in your global stylesheet:')} @import './vela/vela-tokens.css';`);
  console.log(`  ${c.dim('Docs:')} https://qqq80.github.io/vela-ui/components/${targets[0]}.html\n`);
  return 0;
}

async function addBlock(name) {
  if (name === true || !name) {
    console.log(c.red('Usage: vela add --block <name>'));
    return 1;
  }
  let item;
  try {
    item = await readJson(`blocks/${name}.json`);
  } catch (error) {
    console.log(c.red(`Unknown block "${name}".`));
    console.log(c.dim('Registry items live at /r/blocks/<name>.json; run `vela blocks` in this repo to list blocks/.'));
    return 1;
  }
  const cfg = resolveFramework();
  if (cfg.error) {
    console.log(c.red(cfg.error));
    return 1;
  }
  const uses = (item.meta && item.meta.uses) || [];
  console.log(`\n  ${c.accent(name)} ${c.dim(`· block, ${uses.length} component dependencies`)}`);
  const comps = await installComponents(uses, cfg);

  let written = 0;
  let skipped = 0;
  for (const file of item.files || []) {
    const dest = join(cfg.baseDir, file.target);
    if (existsSync(dest) && !cfg.force) {
      console.log(`  ${c.dim('skip')}  ${dest} ${c.dim('(exists, use --force)')}`);
      skipped += 1;
      continue;
    }
    mkdirSync(dirname(dest), { recursive: true });
    writeFileSync(dest, file.content);
    console.log(`  ${c.green('add')}   ${dest} ${c.dim(`${kb(Buffer.byteLength(file.content))}`)}`);
    written += 1;
  }

  const blockCss = join(cfg.baseDir, 'vela', 'blocks', name, `${name}.css`).replace(/\\/g, '/').replace(/^\.?\//, '');
  const blockJs = `vela/blocks/${name}/${name}.js`;
  const hasJs = (item.files || []).some((file) => file.target.endsWith('.js'));

  console.log(`\n  ${c.green(`${comps.written + written} file(s) written`)}, ${comps.skipped + skipped} skipped.`);
  console.log(`  ${c.dim('Import after component CSS:')} @import './${blockCss}';`);
  console.log(`  ${c.dim('Markup:')} copy vela/blocks/${name}/${name}.html into your page${hasJs ? ` · load ${blockJs} at the end` : ''}`);
  console.log(`  ${c.dim('Docs:')} https://qqq80.github.io/vela-ui/blocks/${name}.html\n`);
  return 0;
}

async function tokens() {
  const baseDir = flags.dir || 'src/components';
  const dest = join(baseDir, 'vela', 'vela-tokens.css');
  if (existsSync(dest) && !flags.force) {
    console.log(`  ${c.dim('skip')}  ${dest} exists (use --force)`);
    return 0;
  }
  const content = await readText('tokens.css');
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, content);
  console.log(`  ${c.green('add')}   ${dest}`);
  return 0;
}

async function presets() {
  const cat = await readJson('presets/index.json');
  const pad = (s, n) => String(s).padEnd(n);
  console.log('\n  Color presets');
  for (const p of cat.color) {
    const mark = p.id === cat.default.color ? c.green(' (default)') : '';
    console.log(`  ${c.accent(pad(p.id, 14))}${pad(p.label, 12)} ${c.dim(p.description)}${mark}`);
  }
  console.log('\n  Accent presets');
  for (const p of cat.accent) {
    const mark = p.id === cat.default.accent ? c.green(' (default)') : '';
    const swatch = (p.vars && p.vars.dark && p.vars.dark.accent) || (p.swatches && p.swatches.dark && p.swatches.dark.accent) || '—';
    console.log(`  ${c.accent(pad(p.id, 14))}${pad(p.label, 12)} ${pad(swatch, 9)} ${c.dim(p.description)}${mark}`);
  }
  console.log('\n  Motion presets');
  for (const p of cat.motion) {
    const mark = p.id === cat.default.motion ? c.green(' (default)') : '';
    console.log(`  ${c.accent(pad(p.id, 14))}${pad(p.label, 12)} ${pad(p.dur4, 7)} ${c.dim(p.description)}${mark}`);
  }
  console.log(`\n  Set with: ${c.dim('vela init --preset <color> --accent <accent> --motion <motion>')}\n`);
  return 0;
}

async function init() {
  const cat = await readJson('presets/index.json');
  const framework = String(flags.framework || 'react').toLowerCase();
  const allowed = ['react', 'vue', 'svelte', 'css', 'all'];
  if (!allowed.includes(framework)) {
    console.log(c.red(`Unknown framework "${framework}". Use one of: ${allowed.join(', ')}.`));
    return 1;
  }
  const colorId = String(flags.preset || cat.default.color);
  const accentId = String(flags.accent || cat.default.accent);
  const motionId = String(flags.motion || cat.default.motion);
  const colorIds = cat.color.map((p) => p.id);
  const accentIds = cat.accent.map((p) => p.id);
  const motionIds = cat.motion.map((p) => p.id);
  if (!colorIds.includes(colorId)) {
    console.log(c.red(`Unknown color preset "${colorId}". Run \`vela preset --list\`.`));
    return 1;
  }
  if (!accentIds.includes(accentId)) {
    console.log(c.red(`Unknown accent preset "${accentId}". Run \`vela preset --list\`.`));
    return 1;
  }
  if (!motionIds.includes(motionId)) {
    console.log(c.red(`Unknown motion preset "${motionId}". Run \`vela preset --list\`.`));
    return 1;
  }
  const explicitAccent = accentId !== cat.default.accent;

  const baseDir = flags.dir || 'src/components';
  const velaDir = join(baseDir, 'vela');
  const targets = [
    ['vela-tokens.css', 'tokens.css'],
    [join('presets', 'colors', `${colorId}.css`), `presets/colors/${colorId}.css`],
    ...(explicitAccent ? [[join('presets', 'accents', `${accentId}.css`), `presets/accents/${accentId}.css`]] : []),
    [join('presets', 'motion', `${motionId}.css`), `presets/motion/${motionId}.css`],
  ];
  let written = 0;
  for (const [rel, src] of targets) {
    const dest = join(velaDir, rel);
    if (existsSync(dest) && !flags.force) {
      console.log(`  ${c.dim('skip')}  ${dest} ${c.dim('(exists, use --force)')}`);
      continue;
    }
    const content = await readText(src);
    mkdirSync(dirname(dest), { recursive: true });
    writeFileSync(dest, content);
    console.log(`  ${c.green('add')}   ${dest}`);
    written += 1;
  }

  const config = {
    framework,
    dir: baseDir,
    colorPreset: colorId,
    accentPreset: accentId,
    motionPreset: motionId,
    tokens: join(velaDir, 'vela-tokens.css').replace(/\\/g, '/'),
    presets: [
      join(velaDir, 'presets', 'colors', `${colorId}.css`).replace(/\\/g, '/'),
      ...(explicitAccent ? [join(velaDir, 'presets', 'accents', `${accentId}.css`).replace(/\\/g, '/')] : []),
      join(velaDir, 'presets', 'motion', `${motionId}.css`).replace(/\\/g, '/'),
    ],
  };
  if (existsSync('vela.config.json') && !flags.force) {
    console.log(`  ${c.dim('skip')}  vela.config.json ${c.dim('(exists, use --force)')}`);
  } else {
    writeFileSync('vela.config.json', `${JSON.stringify(config, null, 2)}\n`);
    console.log(`  ${c.green('add')}   vela.config.json`);
    written += 1;
  }

  console.log(`\n  ${c.green(`${written} file(s) written`)}`);
  console.log(`  ${c.dim('Import in order:')} ${config.tokens} → ${config.presets.join(' → ')}`);
  const htmlAttrs = [
    `data-preset="${colorId}"`,
    ...(explicitAccent ? [`data-accent="${accentId}"`] : []),
    `data-motion-preset="${motionId}"`,
  ];
  console.log(`  ${c.dim('Set on <html>:')} ${htmlAttrs.join(' ')}\n`);
  return 0;
}

async function main() {
  const command = positional[0];
  if (flags.help || command === 'help' || (!command && !flags.version)) {
    help();
    return 0;
  }
  if (flags.version || command === '--version') {
    console.log(VERSION);
    return 0;
  }
  const rest = positional.slice(1);
  switch (command) {
    case 'list':
      return list(rest[0]);
    case 'search':
      if (!rest[0]) {
        console.log(c.red('Usage: vela search <query>'));
        return 1;
      }
      return list(rest.join(' '));
    case 'add':
      return add(rest);
    case 'tokens':
      return tokens();
    case 'preset':
      return presets();
    case 'init':
      return init();
    default:
      console.log(c.red(`Unknown command: ${command}`));
      help();
      return 1;
  }
}

main()
  .then((code) => process.exit(code))
  .catch((error) => {
    console.error(c.red(`error: ${error.message}`));
    process.exit(1);
  });
