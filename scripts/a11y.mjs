#!/usr/bin/env node
/**
 * a11y.mjs — axe-core 无障碍扫描（站点关键页 × 浅 / 深两套）。
 *
 * 用法：
 *   node scripts/a11y.mjs                    # 与 a11y-baseline.json 对比，只报新增
 *   node scripts/a11y.mjs --update-baseline  # 重写基线
 *   node scripts/a11y.mjs --json
 *
 * 扫描范围：首页、Playground、预设画廊、Blocks 画廊、设计语言页 + 26 个有代表性的组件详情页。
 * 严重度门槛读 constraints.json › a11y.axeImpact（默认 serious / critical）。
 * 用 emulateMedia('reducedMotion: reduce') 扫描，避免入场动画中途的半透明文字被误判为对比度不足。
 */
import http from 'node:http';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = join(ROOT, 'apps', 'docs');
const CONSTRAINTS = JSON.parse(readFileSync(join(ROOT, 'constraints.json'), 'utf8'));
const IMPACTS = new Set(CONSTRAINTS.a11y.axeImpact);
const PAGES = [
  'index.html',
  'playground.html',
  'presets.html',
  'design.html',
  'blocks.html',
  'components/toggle-switch.html',
  'components/text-field.html',
  'components/loading-button.html',
  'components/modal-scale.html',
  'components/sheet-bottom.html',
  'components/dock.html',
  'components/number-stepper.html',
  'components/select-field.html',
  'components/choice-group.html',
  'components/textarea-field.html',
  'components/confirm-dialog.html',
  'components/badge.html',
  'components/data-table.html',
  'components/date-picker.html',
  'components/command-palette.html',
  'components/navbar.html',
  'components/sidebar.html',
  'components/spinner.html',
  'components/avatar.html',
  'components/hover-card.html',
  'components/separator.html',
  'components/scroll-area.html',
  'components/form-field.html',
  'components/menubar.html',
  'components/tree.html',
  'components/resizable.html',
];
const THEMES = ['dark', 'light'];
const BASELINE = join(ROOT, 'a11y-baseline.json');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.txt': 'text/plain; charset=utf-8',
};

function serve() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const url = new URL(req.url, 'http://localhost');
      const rel = decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname);
      const file = join(DOCS, normalize(rel));
      if (!file.startsWith(DOCS) || !existsSync(file)) {
        res.writeHead(404);
        res.end('not found');
        return;
      }
      res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' });
      res.end(readFileSync(file));
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

const fingerprint = (v) => `${v.page}|${v.theme}|${v.id}|${v.impact}`;

function countByFingerprint(violations) {
  const counts = {};
  for (const v of violations) {
    const k = fingerprint(v);
    counts[k] = (counts[k] || 0) + 1;
  }
  return counts;
}

function diffBaseline(violations, baseline) {
  const base = (baseline && baseline.counts) || {};
  const seen = {};
  const fresh = [];
  for (const v of violations) {
    const k = fingerprint(v);
    seen[k] = (seen[k] || 0) + 1;
    if (seen[k] > (base[k] || 0)) fresh.push(v);
  }
  let resolved = 0;
  for (const [k, n] of Object.entries(base)) resolved += Math.max(0, n - (seen[k] || 0));
  return { fresh, baselined: violations.length - fresh.length, resolved };
}

const axeSource = readFileSync(join(ROOT, 'node_modules', 'axe-core', 'axe.min.js'), 'utf8');

const { server, port } = await serve();
const browser = await chromium.launch({ args: ['--no-sandbox'] });
const violations = [];
try {
  for (const rel of PAGES) {
    if (!existsSync(join(DOCS, rel))) continue;
    for (const theme of THEMES) {
      const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(`http://127.0.0.1:${port}/${rel}`, { waitUntil: 'load' });
      await page.evaluate((t) => document.documentElement.setAttribute('data-theme', t), theme);
      await page.waitForTimeout(120);
      await page.evaluate(axeSource);
      const res = await page.evaluate(() =>
        window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] } }),
      );
      for (const v of res.violations) {
        if (!IMPACTS.has(v.impact)) continue;
        for (const node of v.nodes) {
          violations.push({
            page: rel,
            theme,
            id: v.id,
            impact: v.impact,
            help: v.help,
            target: node.target.join(' '),
          });
        }
      }
      await page.close();
    }
  }
} finally {
  await browser.close();
  server.close();
}

if (process.argv.includes('--update-baseline')) {
  writeFileSync(BASELINE, JSON.stringify({ generatedAt: new Date().toISOString(), counts: countByFingerprint(violations) }, null, 2) + '\n');
  console.log(`已更新基线 ${BASELINE.replace(join(ROOT, ''), '')}：${violations.length} 条 ${[...IMPACTS].join(' / ')}`);
  process.exit(0);
}

const baseline = existsSync(BASELINE) ? JSON.parse(readFileSync(BASELINE, 'utf8')) : { counts: {} };
const diff = diffBaseline(violations, baseline);

if (process.argv.includes('--json')) {
  console.log(JSON.stringify({ total: violations.length, fresh: diff.fresh.length, resolved: diff.resolved, violations: diff.fresh }, null, 2));
} else {
  const grouped = new Map();
  for (const v of diff.fresh) {
    const key = `${v.page} [${v.theme}] ${v.id} (${v.impact}) — ${v.help}`;
    grouped.set(key, [...(grouped.get(key) || []), v.target]);
  }
  for (const [key, targets] of grouped) {
    console.log(key);
    for (const t of [...new Set(targets)].slice(0, 4)) console.log(`    ${t}`);
  }
  console.log(
    `\n扫描 ${PAGES.filter((p) => existsSync(join(DOCS, p))).length} 页 × ${THEMES.length} 主题：${violations.length} 条 ${[...IMPACTS].join(' / ')}，新增 ${diff.fresh.length} 条，基线内 ${diff.baselined} 条${diff.resolved ? `，已消除 ${diff.resolved} 条` : ''}`,
  );
}
process.exit(diff.fresh.length ? 1 : 0);
