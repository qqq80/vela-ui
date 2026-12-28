#!/usr/bin/env node
// Build token artifacts from tokens.json — single source of truth.
// Outputs:
//   dist/tokens.css        CSS custom properties (+ light theme + reduced-motion fallback)
//   dist/tailwind.css      Tailwind CSS v4 @theme bridge
//   dist/tokens.flat.json  Flat map for design tools (Figma variables, docs)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const dist = join(here, 'dist');
mkdirSync(dist, { recursive: true });

const tokens = JSON.parse(readFileSync(join(here, 'tokens.json'), 'utf8'));

const MOTION_GROUPS = ['motion', 'radius', 'space', 'shadow'];
const motionVars = Object.keys(tokens.motion).map((k) => `--v-${k}`);
const staticGroups = ['motion', 'radius', 'space', 'shadow'];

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

writeFileSync(join(dist, 'tokens.css'), css);
writeFileSync(join(dist, 'tailwind.css'), tailwind);
writeFileSync(join(dist, 'tokens.flat.json'), JSON.stringify({ version: tokens.version, tokens: flat }, null, 2));

const count = Object.keys(flat).length;
console.log(`[tokens] v${tokens.version} → ${count} tokens (css / tailwind / flat json)`);
