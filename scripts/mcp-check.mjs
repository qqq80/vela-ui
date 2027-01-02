#!/usr/bin/env node
// MCP smoke test — spawns packages/mcp/bin/vela-mcp.mjs over stdio and exercises the protocol.
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BIN = join(ROOT, 'packages', 'mcp', 'bin', 'vela-mcp.mjs');
const components = JSON.parse(await import('node:fs/promises').then((fs) => fs.readFile(join(ROOT, 'registry', 'toggle-switch', 'meta.json'), 'utf8')).catch(() => '{}'));

let failures = 0;
const check = (name, ok, detail = '') => {
  console.log(`${ok ? '  ok  ' : ' FAIL '} ${name}${detail && !ok ? ` — ${detail}` : ''}`);
  if (!ok) failures += 1;
};

const child = spawn(process.execPath, [BIN], { stdio: ['pipe', 'pipe', 'pipe'] });
const pending = new Map();
const rl = createInterface({ input: child.stdout });
rl.on('line', (line) => {
  const msg = JSON.parse(line);
  const resolver = pending.get(msg.id);
  if (resolver) {
    pending.delete(msg.id);
    resolver(msg);
  }
});

let nextId = 1;
function request(method, params) {
  const id = nextId++;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`timeout waiting for ${method}`)), 8000);
    pending.set(id, (msg) => {
      clearTimeout(timer);
      resolve(msg);
    });
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
  });
}

const call = (name, args = {}) => request('tools/call', { name, arguments: args });

try {
  const init = await request('initialize', { protocolVersion: '2024-11-05', clientInfo: { name: 'vela-check', version: '1' } });
  check('initialize 返回 serverInfo 与 tools 能力', init.result?.serverInfo?.name === 'vela-ui' && init.result?.capabilities?.tools !== undefined, JSON.stringify(init).slice(0, 160));

  // notification 不应有响应
  child.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n');

  const list = await request('tools/list');
  const names = (list.result?.tools || []).map((t) => t.name);
  const expected = ['search_components', 'get_component', 'list_blocks', 'get_block', 'list_presets', 'get_tokens'];
  check('tools/list 暴露 6 个工具', expected.every((n) => names.includes(n)) && names.length === expected.length, names.join(','));

  const search = await call('search_components', { query: '开关' });
  const searchOut = JSON.parse(search.result.content[0].text);
  check('search_components 中文关键词能命中 toggle-switch', searchOut.components.some((c) => c.name === 'toggle-switch'), search.result.content[0].text.slice(0, 120));

  const comp = await call('get_component', { name: 'toggle-switch', include: ['meta', 'css', 'react'] });
  const compOut = JSON.parse(comp.result.content[0].text);
  check(
    'get_component 返回 meta / css / react，且不含未请求的 vue',
    compOut.meta?.name === 'toggle-switch' && compOut.css?.includes('.v-toggle') && compOut.react?.includes('export') && !compOut.vue,
    Object.keys(compOut).join(','),
  );
  const compDefault = JSON.parse((await call('get_component', { name: 'toggle-switch' })).result.content[0].text);
  check('get_component 默认只带 meta + css', compDefault.css && compDefault.meta && !compDefault.react && !compDefault.vue && !compDefault.svelte, compDefault.filesIncluded?.join(','));

  const missing = await call('get_component', { name: 'definitely-not-a-component' });
  check('未知组件返回 isError', missing.result?.isError === true, JSON.stringify(missing).slice(0, 120));

  const blocks = await call('list_blocks');
  const blocksOut = JSON.parse(blocks.result.content[0].text);
  check('list_blocks 返回全部 6 个区块', blocksOut.total === 6, String(blocksOut.total));

  const block = await call('get_block', { name: 'pricing-card' });
  const blockOut = JSON.parse(block.result.content[0].text);
  check('get_block 返回 block.html / css / js', blockOut.html?.includes('<') && blockOut.css?.includes('.v-block') && typeof blockOut.js === 'string', Object.keys(blockOut).join(','));

  const presets = await call('list_presets');
  const presetsOut = JSON.parse(presets.result.content[0].text);
  check('list_presets 返回 3 色板 / 7 强调色 / 3 动效', presetsOut.color?.length === 3 && presetsOut.accent?.length === 7 && presetsOut.motion?.length === 3, JSON.stringify(presetsOut).slice(0, 120));

  const tokens = await call('get_tokens');
  const tokensOut = JSON.parse(tokens.result.content[0].text);
  check('get_tokens 返回含 --v- 的 CSS 令牌', typeof tokensOut.tokens === 'string' && tokensOut.tokens.includes('--v-'), String(tokensOut.format));

  const unknownTool = await call('not_a_tool');
  check('未知工具返回 isError', unknownTool.result?.isError === true);

  const unknownMethod = await request('does/not/exist');
  check('未知方法返回 -32601', unknownMethod.error?.code === -32601);
} catch (e) {
  check('MCP 会话未抛错', false, e.message);
} finally {
  child.kill();
}

console.log(`\nMCP smoke: ${failures ? `${failures} failed` : 'all passed'}`);
process.exit(failures ? 1 : 0);
