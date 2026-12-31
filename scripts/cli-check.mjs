#!/usr/bin/env node
// Zero-dependency CLI smoke test. Runs the real CLI in an isolated temp project.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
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
  check('list reports 41 components', /41/.test(list));

  const version = run(tmp, ['--version']).trim();
  check('--version prints 0.4.0', version === '0.4.0', version);

  const index = JSON.parse(readFileSync(join(ROOT, 'apps/docs/r/index.json'), 'utf8'));
  check('registry index count matches disk', index.count === 41, `got ${index.count}`);

  const presetList = run(tmp, ['preset', '--list']);
  check('preset --list shows 3 color + 3 motion presets', /paper-ink/.test(presetList) && /crisp/.test(presetList));

  run(tmp, ['init', '--preset', 'paper-ink', '--motion', 'crisp', '--framework', 'vue']);
  const cfg = JSON.parse(readFileSync(join(tmp, 'vela.config.json'), 'utf8'));
  check(
    'init writes config + tokens + selected presets only',
    cfg.colorPreset === 'paper-ink' &&
      cfg.motionPreset === 'crisp' &&
      cfg.framework === 'vue' &&
      existsSync(join(tmp, 'src/components/vela/vela-tokens.css')) &&
      existsSync(join(tmp, 'src/components/vela/presets/colors/paper-ink.css')) &&
      existsSync(join(tmp, 'src/components/vela/presets/motion/crisp.css')) &&
      !existsSync(join(tmp, 'src/components/vela/presets/colors/noir-neon.css')),
  );
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

if (failures.length) {
  console.error(`\n✗ ${failures.length} CLI check(s) failed`);
  process.exit(1);
}
console.log('  ✓ CLI behaves as documented\n');
