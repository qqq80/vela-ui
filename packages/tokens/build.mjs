#!/usr/bin/env node
// Build token artifacts from tokens.json — single source of truth.
// Outputs:
//   dist/tokens.css               CSS custom properties (+ light theme + reduced-motion fallback)
//   dist/tailwind.css             Tailwind CSS v4 @theme bridge
//   dist/tokens.flat.json         Flat map for design tools (Figma variables, docs)
//   dist/presets/index.json       Preset catalog with resolved values
//   dist/presets/colors/*.css     Orthogonal color preset overlays
//   dist/presets/accents/*.css    Orthogonal accent preset overlays (accent / accent-ink / accent-2)
//   dist/presets/motion/*.css     Orthogonal motion preset overlays
//   dist/figma-variables.json     Minimal Figma Variables adapter from tokens.flat.json
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const dist = join(here, 'dist');
const presetsDir = join(dist, 'presets');
mkdirSync(join(presetsDir, 'colors'), { recursive: true });
mkdirSync(join(presetsDir, 'accents'), { recursive: true });
mkdirSync(join(presetsDir, 'motion'), { recursive: true });

const tokens = JSON.parse(readFileSync(join(here, 'tokens.json'), 'utf8'));
const catalog = JSON.parse(readFileSync(join(here, 'presets.json'), 'utf8'));

const motionVars = Object.keys(tokens.motion).map((k) => `--v-${k}`);
const staticGroups = ['motion', 'radius', 'space', 'shadow'];
const colorKeys = Object.keys(tokens.color.dark);

function colorBlock(theme) {
  return Object.entries(tokens.color[theme])
    .map(([k, v]) => `  --v-${k}: ${v};`)
    .join('\n');
}

function staticBlock() {
  return staticGroups
    .flatMap((g) => Object.entries(tokens[g]).map(([k, v]) => `  --v-${k}: ${v};`))
    .join('\n');
}

function varBlock(map) {
  return Object.entries(map)
    .map(([k, v]) => `  --v-${k}: ${v};`)
    .join('\n');
}

function readOverlay(kind, id) {
  return JSON.parse(readFileSync(join(here, 'presets', kind, `${id}.json`), 'utf8'));
}

function resolveColor(id) {
  const overlay = readOverlay('color', id);
  return {
    dark: { ...tokens.color.dark, ...(overlay.dark || {}) },
    light: { ...tokens.color.light, ...(overlay.light || {}) },
  };
}

function resolveMotion(id) {
  return { ...tokens.motion, ...readOverlay('motion', id) };
}

/* Accent presets override only the accent family. Empty overlay = "follow the color preset". */
function resolveAccent(id) {
  const overlay = readOverlay('accent', id);
  return { dark: overlay.dark || {}, light: overlay.light || {} };
}

const reducedBlock = motionVars.map((v) => `  ${v}: 1ms;`).join('\n');

const css = `/*! Vela UI tokens v${tokens.version} — generated from tokens.json, do not edit by hand. */
:root {
  color-scheme: dark;
${colorBlock('dark')}
${staticBlock()}
}

[data-theme='light'] {
  color-scheme: light;
${colorBlock('light')}
}

/* Reduced motion is handled in the token layer: every duration collapses to 1ms,
   so components that only reference --v-dur-* degrade automatically. */
@media (prefers-reduced-motion: reduce) {
  :root {
${reducedBlock}
  }
}

[data-motion='reduce'] {
${reducedBlock}
}
`;

const tailwind = `/* Vela UI tokens → Tailwind CSS v4 theme bridge (import after tokens.css) */
@theme {
${Object.keys(tokens.color.dark)
  .map((k) => `  --color-v-${k}: var(--v-${k});`)
  .join('\n')}
  --radius-v-1: var(--v-r-1);
  --radius-v-2: var(--v-r-2);
  --radius-v-3: var(--v-r-3);
  --radius-v-4: var(--v-r-4);
  --ease-v-out: var(--v-ease-out);
  --ease-v-spring: var(--v-ease-spring);
  --ease-v-in-out: var(--v-ease-in-out);
  --ease-v-in: var(--v-ease-in);
}
`;

const flat = {};
for (const g of ['motion', 'radius', 'space', 'shadow']) {
  for (const [k, v] of Object.entries(tokens[g])) flat[`--v-${k}`] = v;
}
for (const [k, v] of Object.entries(tokens.color.dark)) flat[`--v-${k}`] = { dark: v, light: tokens.color.light[k] };

/* Presets: import after tokens.css. Color uses [data-preset], motion uses [data-motion-preset].
   Both re-declare the reduced-motion collapse so preset selectors never override it. */
const presetCatalog = {
  version: catalog.version,
  default: catalog.default,
  color: [],
  accent: [],
  motion: [],
};

for (const meta of catalog.color) {
  const resolved = resolveColor(meta.id);
  const file = `/*! Vela UI color preset "${meta.id}" — import after tokens.css. */
[data-preset='${meta.id}'] {
  color-scheme: dark;
${varBlock(resolved.dark)}
}

[data-preset='${meta.id}'][data-theme='light'] {
  color-scheme: light;
${varBlock(resolved.light)}
}
`;
  writeFileSync(join(presetsDir, 'colors', `${meta.id}.css`), file);
  presetCatalog.color.push({
    ...meta,
    swatches: {
      dark: { bg: resolved.dark.bg, accent: resolved.dark.accent },
      light: { bg: resolved.light.bg, accent: resolved.light.accent },
    },
    vars: resolved,
  });
}

for (const meta of catalog.accent) {
  const resolved = resolveAccent(meta.id);
  const isEmpty = !Object.keys(resolved.dark).length && !Object.keys(resolved.light).length;
  /* :root[...] keeps specificity (0,2,0) / (0,3,0) above any [data-preset] rule,
     so an accent preset always wins over the color theme regardless of import order. */
  const file = isEmpty
    ? `/*! Vela UI accent preset "${meta.id}" — follows the active color preset, no overrides. */\n`
    : `/*! Vela UI accent preset "${meta.id}" — import after tokens.css. Overrides the accent family of any color preset. */
:root[data-accent='${meta.id}'] {
${varBlock(resolved.dark)}
}

:root[data-accent='${meta.id}'][data-theme='light'] {
${varBlock(resolved.light)}
}
`;
  writeFileSync(join(presetsDir, 'accents', `${meta.id}.css`), file);
  const swatchSource = isEmpty
    ? { dark: tokens.color.dark, light: tokens.color.light }
    : resolved;
  presetCatalog.accent.push({
    ...meta,
    swatches: {
      dark: { accent: swatchSource.dark.accent, 'accent-ink': swatchSource.dark['accent-ink'], 'accent-2': swatchSource.dark['accent-2'] },
      light: { accent: swatchSource.light.accent, 'accent-ink': swatchSource.light['accent-ink'], 'accent-2': swatchSource.light['accent-2'] },
    },
    vars: resolved,
  });
}

for (const meta of catalog.motion) {
  const resolved = resolveMotion(meta.id);
  const file = `/*! Vela UI motion preset "${meta.id}" — import after tokens.css. */
[data-motion-preset='${meta.id}'] {
${varBlock(resolved)}
}

@media (prefers-reduced-motion: reduce) {
  [data-motion-preset='${meta.id}'] {
${reducedBlock}
  }
}

[data-motion-preset='${meta.id}'][data-motion='reduce'] {
${reducedBlock}
}
`;
  writeFileSync(join(presetsDir, 'motion', `${meta.id}.css`), file);
  presetCatalog.motion.push({
    ...meta,
    dur4: resolved['dur-4'],
    stagger: resolved.stagger,
    vars: resolved,
  });
}

writeFileSync(join(presetsDir, 'index.json'), JSON.stringify(presetCatalog, null, 2));

/* Minimal Figma Variables adapter — derived from tokens.flat.json, no second source of truth. */
const figma = {
  version: tokens.version,
  source: 'tokens.json',
  collections: {},
};
const groupOf = (key) => {
  if (colorKeys.includes(key.replace(/^--v-/, ''))) return 'Color';
  if (key.startsWith('--v-dur-') || key.startsWith('--v-ease-') || key.startsWith('--v-dist-') ||
      key.startsWith('--v-blur-') || key.startsWith('--v-scale-') || key === '--v-stagger') return 'Motion';
  if (key.startsWith('--v-r-')) return 'Radius';
  if (key.startsWith('--v-s-')) return 'Space';
  return 'Shadow';
};
for (const [key, value] of Object.entries(flat)) {
  const name = groupOf(key);
  figma.collections[name] ??= { modes: name === 'Color' ? ['dark', 'light'] : ['default'], variables: {} };
  figma.collections[name].variables[key] = {
    type: name === 'Color' ? 'COLOR' : 'STRING',
    values: name === 'Color' ? (typeof value === 'string' ? { dark: value } : value) : { default: value },
  };
}

writeFileSync(join(dist, 'tokens.css'), css);
writeFileSync(join(dist, 'tailwind.css'), tailwind);
writeFileSync(join(dist, 'tokens.flat.json'), JSON.stringify({ version: tokens.version, tokens: flat }, null, 2));
writeFileSync(join(dist, 'figma-variables.json'), JSON.stringify(figma, null, 2));

const count = Object.keys(flat).length;
console.log(
  `[tokens] v${tokens.version} → ${count} tokens (css / tailwind / flat json / figma json) · ` +
  `${presetCatalog.color.length} color × ${presetCatalog.accent.length} accent × ${presetCatalog.motion.length} motion presets`,
);
