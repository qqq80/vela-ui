#!/usr/bin/env node
// Zero-dependency CLI smoke test. Runs the real CLI in an isolated temp project.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const CLI = join(ROOT, 'packages', 'cli', 'bin', 'vela.mjs');
const failures = [];

function run(cwd, args) {
  return execFileSync(process.execPath, [CLI, ...args], {
    cwd,
    encoding: 'utf8',
    env: { ...process.env, NO_COLOR: '1' },
  });
}

function check(label, condition, detail = '') {
  if (condition) console.log(`  ✓ ${label}`);
  else {
    console.log(`  ✗ ${label}${detail ? ` — ${detail}` : ''}`);
    failures.push(label);
  }
}

const tmp = mkdtempSync(join(tmpdir(), 'vela-cli-'));
try {
  console.log('[cli] smoke test…');

  // Boolean flags must not consume the following positional argument.
  const out = run(tmp, ['add', '--force', 'toggle-switch']);
  check(
    'add --force <slug> resolves the component',
    existsSync(join(tmp, 'src/components/vela/toggle-switch/toggle-switch.jsx')),
    out.trim(),
  );
  check(
    'add writes css + tokens',
    existsSync(join(tmp, 'src/components/vela/toggle-switch/toggle-switch.css')) &&
      existsSync(join(tmp, 'src/components/vela/vela-tokens.css')),
  );

  run(tmp, ['add', '--dir', 'ui', '--framework', 'vue', 'modal-scale']);
  check(
    'add --framework vue writes the Vue wrapper',
    existsSync(join(tmp, 'ui/vela/modal-scale/modal-scale.vue')),
  );

  const list = run(tmp, ['list']);
  const index = JSON.parse(readFileSync(join(ROOT, 'apps/docs/r/index.json'), 'utf8'));
  const expected = index.count;
  check(`list reports ${expected} components`, list.includes(String(expected)));

  const expectedVersion = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).version;
  const version = run(tmp, ['--version']).trim();
  check(`--version prints ${expectedVersion}`, version === expectedVersion, version);

  const onDisk = readdirSync(join(ROOT, 'registry'), { withFileTypes: true }).filter(
    (entry) => entry.isDirectory() && !entry.name.startsWith('_'),
  ).length;
  check('registry index count matches disk', index.count === onDisk, `index ${index.count} vs disk ${onDisk}`);

  const blockDir = mkdtempSync(join(tmpdir(), 'vela-cli-block-'));
  try {
    run(blockDir, ['add', '--block', 'pricing-card', '--framework', 'vue']);
    const velaDir = join(blockDir, 'src/components/vela');
    const blockOut = join(velaDir, 'blocks/pricing-card');
    check(
      'add --block installs block files + component dependencies',
      existsSync(join(blockOut, 'pricing-card.html')) &&
        existsSync(join(blockOut, 'pricing-card.css')) &&
        existsSync(join(blockOut, 'pricing-card.js')) &&
        existsSync(join(velaDir, 'vela-tokens.css')) &&
        ['glow-card', 'gradient-text', 'toggle-switch', 'ripple-button', 'tooltip'].every(
          (slug) => existsSync(join(velaDir, slug, `${slug}.css`)) && existsSync(join(velaDir, slug, `${slug}.vue`)),
        ) &&
        readFileSync(join(blockOut, 'pricing-card.html'), 'utf8').includes('data-block="pricing-card"') &&
        !existsSync(join(velaDir, 'glow-card/glow-card.jsx')),
    );
  } finally {
    rmSync(blockDir, { recursive: true, force: true });
  }

  const authDir = mkdtempSync(join(tmpdir(), 'vela-cli-block-auth-'));
  try {
    run(authDir, ['add', '--block', 'auth-screen']);
    const velaDir = join(authDir, 'src/components/vela');
    const blockOut = join(velaDir, 'blocks/auth-screen');
    check(
      'add --block auth-screen installs block files + its five components',
      existsSync(join(blockOut, 'auth-screen.html')) &&
        existsSync(join(blockOut, 'auth-screen.css')) &&
        existsSync(join(blockOut, 'auth-screen.js')) &&
        ['glass-card', 'shimmer-text', 'input-feedback', 'pin-input', 'ripple-button'].every(
          (slug) => existsSync(join(velaDir, slug, `${slug}.css`)) && existsSync(join(velaDir, slug, `${slug}.jsx`)),
        ) &&
        readFileSync(join(blockOut, 'auth-screen.html'), 'utf8').includes('data-block="auth-screen"') &&
        !existsSync(join(blockOut, 'pricing-card.html')),
    );
  } finally {
    rmSync(authDir, { recursive: true, force: true });
  }

  const settingsDir = mkdtempSync(join(tmpdir(), 'vela-cli-block-settings-'));
  try {
    run(settingsDir, ['add', '--block', 'settings-panel']);
    const velaDir = join(settingsDir, 'src/components/vela');
    const blockOut = join(velaDir, 'blocks/settings-panel');
    check(
      'add --block settings-panel installs block files + its six components',
      existsSync(join(blockOut, 'settings-panel.html')) &&
        existsSync(join(blockOut, 'settings-panel.css')) &&
        existsSync(join(blockOut, 'settings-panel.js')) &&
        ['tabs-slide', 'toggle-switch', 'segmented-control', 'input-feedback', 'modal-scale', 'toast-stack'].every(
          (slug) => existsSync(join(velaDir, slug, `${slug}.css`)) && existsSync(join(velaDir, slug, `${slug}.jsx`)),
        ) &&
        readFileSync(join(blockOut, 'settings-panel.html'), 'utf8').includes('data-block="settings-panel"') &&
        !existsSync(join(velaDir, 'popover')),
    );
  } finally {
    rmSync(settingsDir, { recursive: true, force: true });
  }

  const presetList = run(tmp, ['preset', '--list']);
  check(
    'preset --list shows color + accent + motion presets',
    /paper-ink/.test(presetList) && /ocean/.test(presetList) && /crisp/.test(presetList),
  );

  run(tmp, ['init', '--preset', 'paper-ink', '--accent', 'ocean', '--motion', 'crisp', '--framework', 'vue']);
  const cfg = JSON.parse(readFileSync(join(tmp, 'vela.config.json'), 'utf8'));
  check(
    'init writes config + tokens + selected presets only',
    cfg.colorPreset === 'paper-ink' &&
      cfg.accentPreset === 'ocean' &&
      cfg.motionPreset === 'crisp' &&
      cfg.framework === 'vue' &&
      existsSync(join(tmp, 'src/components/vela/vela-tokens.css')) &&
      existsSync(join(tmp, 'src/components/vela/presets/colors/paper-ink.css')) &&
      existsSync(join(tmp, 'src/components/vela/presets/accents/ocean.css')) &&
      existsSync(join(tmp, 'src/components/vela/presets/motion/crisp.css')) &&
      !existsSync(join(tmp, 'src/components/vela/presets/colors/noir-neon.css')) &&
      !existsSync(join(tmp, 'src/components/vela/presets/accents/teal.css')),
  );

  const defDir = mkdtempSync(join(tmpdir(), 'vela-cli-default-'));
  try {
    run(defDir, ['init']);
    check(
      'init with default accent copies no accent css',
      JSON.parse(readFileSync(join(defDir, 'vela.config.json'), 'utf8')).accentPreset === 'theme' &&
        !existsSync(join(defDir, 'src/components/vela/presets/accents/theme.css')),
    );
  } finally {
    rmSync(defDir, { recursive: true, force: true });
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

if (failures.length) {
  console.error(`\n✗ ${failures.length} CLI check(s) failed`);
  process.exit(1);
}
console.log('  ✓ CLI behaves as documented\n');
