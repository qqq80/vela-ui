#!/usr/bin/env node
// L3 preset quality gates — runs locally and in CI (`npm run check:presets`).
// Checks: key subsets · WCAG AA contrast · accent overlay scope · monotonic durations ·
//         reduced-motion collapse · figma adapter parity · default zero-drift · built artifacts.
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TOKENS = join(ROOT, 'packages', 'tokens');
const DIST = join(TOKENS, 'dist');
const base = JSON.parse(readFileSync(join(TOKENS, 'tokens.json'), 'utf8'));
const catalog = JSON.parse(readFileSync(join(TOKENS, 'presets.json'), 'utf8'));

const errors = [];
const fail = (scope, message) => errors.push(`[${scope}] ${message}`);

function luminance(hex) {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return NaN;
  const c = hex.slice(1).match(/../g).map((x) => parseInt(x, 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

function contrast(a, b) {
  const l1 = luminance(a);
  const l2 = luminance(b);
  if (!Number.isFinite(l1) || !Number.isFinite(l2)) return 0;
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function checkContrast(scope, c) {
  const pairs = [
    ['text', 'bg', 4.5],
    ['text', 'surface', 4.5],
    ['accent-ink', 'accent', 4.5],
    ['muted', 'bg', 3.0],
    ['accent-2', 'bg', 3.0],
    ['accent-2', 'surface', 3.0],
  ];
  for (const [fg, bg, min] of pairs) {
    const ratio = contrast(c[fg], c[bg]);
    if (ratio < min) fail(scope, `${fg}/${bg} contrast ${ratio.toFixed(2)} < ${min}:1`);
  }
}

function loadOverlay(kind, id) {
  const path = join(TOKENS, 'presets', kind, `${id}.json`);
  if (!existsSync(path)) {
    fail(`${kind}/${id}`, `missing ${path.slice(ROOT.length + 1)}`);
    return {};
  }
  return JSON.parse(readFileSync(path, 'utf8'));
}

function resolve(kind, id) {
  const overlay = loadOverlay(kind, id);
  if (kind === 'color') {
    return {
      dark: { ...base.color.dark, ...(overlay.dark || {}) },
      light: { ...base.color.light, ...(overlay.light || {}) },
    };
  }
  return { ...base.motion, ...overlay };
}

/* 1 — catalog structure */
const colorDir = readdirSync(join(TOKENS, 'presets', 'color')).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)).sort();
const accentDir = readdirSync(join(TOKENS, 'presets', 'accent')).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)).sort();
const motionDir = readdirSync(join(TOKENS, 'presets', 'motion')).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)).sort();
const colorIds = catalog.color.map((p) => p.id);
const accentIds = catalog.accent.map((p) => p.id);
const motionIds = catalog.motion.map((p) => p.id);
const idsByKind = { color: colorIds, accent: accentIds, motion: motionIds };
for (const [kind, ids, files] of [['color', colorIds, colorDir], ['accent', accentIds, accentDir], ['motion', motionIds, motionDir]]) {
  if (ids.length !== files.length || ids.some((id) => !files.includes(id))) {
    fail(kind, `catalog ids ${ids.join(', ')} do not match files ${files.join(', ')}`);
  }
  if (new Set(ids).size !== ids.length) fail(kind, 'duplicate preset ids');
}
for (const key of ['color', 'accent', 'motion']) {
  if (!idsByKind[key].includes(catalog.default[key])) {
    fail('catalog', `default.${key} "${catalog.default[key]}" is not listed`);
  }
}

/* 2 — color presets: key subsets + contrast */
for (const id of colorIds) {
  const overlay = loadOverlay('color', id);
  const scope = `color/${id}`;
  for (const mode of ['dark', 'light']) {
    for (const key of Object.keys(overlay[mode] || {})) {
      if (!(key in base.color[mode])) fail(scope, `${mode}.${key} is not a base color token`);
    }
    checkContrast(`${scope}/${mode}`, resolve('color', id)[mode]);
  }
}

/* 2b — accent presets: overlay may only touch the accent family, and it must stay
   legible when layered over every color preset in both modes. The default accent is
   an empty overlay ("follow the color preset"), so it is exempt from cross checks. */
const ACCENT_KEYS = ['accent', 'accent-ink', 'accent-2'];
const colorThemes = colorIds.map((id) => ({ id, ...resolve('color', id) }));
for (const id of accentIds) {
  const overlay = loadOverlay('accent', id);
  const scope = `accent/${id}`;
  const isDefault = id === catalog.default.accent;
  for (const top of Object.keys(overlay)) {
    if (!['dark', 'light'].includes(top)) fail(scope, `unexpected top-level key "${top}"`);
  }
  for (const mode of ['dark', 'light']) {
    const map = overlay[mode] || {};
    for (const [key, value] of Object.entries(map)) {
      if (!(key in base.color[mode])) fail(scope, `${mode}.${key} is not a base color token`);
      else if (!ACCENT_KEYS.includes(key)) fail(scope, `${mode}.${key} is not an accent token (only ${ACCENT_KEYS.join(', ')} allowed)`);
      if (typeof value !== 'string' || !/^#[0-9a-f]{6}$/i.test(value)) fail(scope, `${mode}.${key} must be #rrggbb, got ${value}`);
    }
    if (isDefault) continue;
    for (const key of ACCENT_KEYS) {
      if (!(key in map)) fail(scope, `${mode}.${key} is required for an explicit accent preset`);
    }
    if (!map.accent || !map['accent-ink']) continue;
    const ink = contrast(map['accent-ink'], map.accent);
    if (ink < 4.5) fail(scope, `${mode} accent-ink/accent contrast ${ink.toFixed(2)} < 4.5:1`);
    if (!map['accent-2']) continue;
    for (const theme of colorThemes) {
      for (const bgKey of ['bg', 'surface']) {
        const ratio = contrast(map['accent-2'], theme[mode][bgKey]);
        if (ratio < 3.0) fail(scope, `${mode} accent-2 on ${theme.id}/${bgKey} contrast ${ratio.toFixed(2)} < 3.0:1`);
      }
    }
  }
}

/* 3 — motion presets: key subsets + monotonic durations */
for (const id of motionIds) {
  const overlay = loadOverlay('motion', id);
  const scope = `motion/${id}`;
  for (const key of Object.keys(overlay)) {
    if (!(key in base.motion)) fail(scope, `${key} is not a base motion token`);
  }
  const resolved = resolve('motion', id);
  const durs = [1, 2, 3, 4].map((n) => parseFloat(resolved[`dur-${n}`]));
  if (durs.some((n) => !Number.isFinite(n) || n <= 0)) fail(scope, 'dur-1..4 must be positive durations');
  else if (!(durs[0] < durs[1] && durs[1] < durs[2] && durs[2] < durs[3])) {
    fail(scope, `dur-1..4 must be strictly increasing (${durs.join(' < ')})`);
  }
}

/* 4 — default zero-drift */
const defaultColor = resolve('color', catalog.default.color);
const defaultMotion = resolve('motion', catalog.default.motion);
for (const mode of ['dark', 'light']) {
  for (const [key, value] of Object.entries(base.color[mode])) {
    if (defaultColor[mode][key] !== value) {
      fail('default', `color ${mode}.${key} drifted from tokens.json`);
    }
  }
}
for (const [key, value] of Object.entries(base.motion)) {
  if (defaultMotion[key] !== value) fail('default', `motion ${key} drifted from tokens.json`);
}
/* Default accent resolved against the default color theme must equal tokens.json. */
const defaultAccentOverlay = loadOverlay('accent', catalog.default.accent) || {};
for (const mode of ['dark', 'light']) {
  const override = defaultAccentOverlay[mode] || {};
  for (const key of ACCENT_KEYS) {
    const value = key in override ? override[key] : defaultColor[mode][key];
    if (value !== base.color[mode][key]) fail('default', `accent ${mode}.${key} drifted from tokens.json`);
  }
}

/* 5 — built artifacts + reduced-motion collapse in motion preset CSS */
const required = [
  join(DIST, 'tokens.css'),
  join(DIST, 'tailwind.css'),
  join(DIST, 'tokens.flat.json'),
  join(DIST, 'figma-variables.json'),
  join(DIST, 'presets', 'index.json'),
  ...colorIds.map((id) => join(DIST, 'presets', 'colors', `${id}.css`)),
  ...accentIds.map((id) => join(DIST, 'presets', 'accents', `${id}.css`)),
  ...motionIds.map((id) => join(DIST, 'presets', 'motion', `${id}.css`)),
];
for (const file of required) {
  if (!existsSync(file)) fail('artifacts', `missing ${file.slice(ROOT.length + 1)} — run npm run build`);
}
for (const id of accentIds) {
  const path = join(DIST, 'presets', 'accents', `${id}.css`);
  if (!existsSync(path)) continue;
  const css = readFileSync(path, 'utf8');
  const overlay = loadOverlay('accent', id);
  const explicit = Boolean(Object.keys(overlay.dark || {}).length || Object.keys(overlay.light || {}).length);
  if (explicit) {
    if (!css.includes(`:root[data-accent='${id}']`)) fail(`accent/${id}`, 'built CSS must scope overrides with :root[data-accent] to beat color presets');
    if (!css.includes(`:root[data-accent='${id}'][data-theme='light']`)) fail(`accent/${id}`, 'built CSS lacks a light-mode block');
  } else if (/\{/.test(css)) {
    fail(`accent/${id}`, 'default accent CSS must not declare overrides');
  }
}
for (const id of motionIds) {
  const path = join(DIST, 'presets', 'motion', `${id}.css`);
  if (!existsSync(path)) continue;
  const css = readFileSync(path, 'utf8');
  if (!/prefers-reduced-motion:\s*reduce/.test(css)) fail(`motion/${id}`, 'built CSS lacks reduced-motion guard');
  for (const n of [1, 2, 3, 4]) {
    if (!new RegExp(`--v-dur-${n}:\\s*1ms;`).test(css)) {
      fail(`motion/${id}`, `built CSS does not collapse --v-dur-${n} to 1ms`);
    }
  }
}

/* 6 — Figma adapter parity with tokens.flat.json */
if (existsSync(join(DIST, 'figma-variables.json')) && existsSync(join(DIST, 'tokens.flat.json'))) {
  const figma = JSON.parse(readFileSync(join(DIST, 'figma-variables.json'), 'utf8'));
  const flat = JSON.parse(readFileSync(join(DIST, 'tokens.flat.json'), 'utf8')).tokens;
  const seen = new Set();
  for (const collection of Object.values(figma.collections || {})) {
    for (const [key, variable] of Object.entries(collection.variables || {})) {
      seen.add(key);
      if (!(key in flat)) { fail('figma', `${key} not in tokens.flat.json`); continue; }
      const expected = typeof flat[key] === 'string' ? { default: flat[key] } : flat[key];
      for (const [mode, value] of Object.entries(expected)) {
        if (variable.values[mode] !== value) fail('figma', `${key}/${mode} = ${variable.values[mode]} ≠ ${value}`);
      }
    }
  }
  for (const key of Object.keys(flat)) {
    if (!seen.has(key)) fail('figma', `${key} missing from figma-variables.json`);
  }
}

if (errors.length) {
  console.error(`✗ ${errors.length} preset gate(s) failed:`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(`✓ presets: ${colorIds.length} color × ${accentIds.length} accent × ${motionIds.length} motion · AA contrast / zero-drift / figma parity OK`);
