#!/usr/bin/env node
/**
 * vela-mcp.mjs — Vela UI 的 MCP server（stdio / JSON-RPC 2.0，零依赖）。
 *
 * 跑法：node packages/mcp/bin/vela-mcp.mjs
 * 接入示例（Claude Code / Antigravity / Cursor 等支持 stdio MCP 的客户端）：
 *   {
 *     "mcpServers": {
 *       "vela-ui": { "command": "node", "args": ["<repo>/packages/mcp/bin/vela-mcp.mjs"] }
 *     }
 *   }
 * 协议：newline-delimited JSON；支持 initialize / notifications/initialized / tools/list / tools/call / ping。
 */
import { createInterface } from 'node:readline';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TOOLS, callTool } from '../lib/tools.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const PKG = JSON.parse(readFileSync(join(HERE, '..', 'package.json'), 'utf8'));

if (existsSync(join(HERE, '..', '..', '..', 'registry'))) {
  // 本地仓库直跑：数据来自仓库根目录
} else {
  console.error('[vela-mcp] 提示：未在仓库根目录附近找到 registry/，请从源码仓库（或已发布包含 registry 的包）运行。');
}

const PROTOCOL_VERSION = '2024-11-05';

function send(message) {
  process.stdout.write(JSON.stringify(message) + '\n');
}

function reply(id, result) {
  send({ jsonrpc: '2.0', id, result });
}

function replyError(id, code, message) {
  send({ jsonrpc: '2.0', id, error: { code, message } });
}

export function handleMessage(message) {
  const { id, method, params } = message || {};
  // notifications（无 id）不回复
  const isNotification = id === undefined || id === null;

  if (method === 'initialize') {
    if (isNotification) return;
    reply(id, {
      protocolVersion: typeof params?.protocolVersion === 'string' ? params.protocolVersion : PROTOCOL_VERSION,
      capabilities: { tools: {} },
      serverInfo: { name: 'vela-ui', version: PKG.version },
    });
    return;
  }

  if (method === 'notifications/initialized' || (typeof method === 'string' && method.startsWith('notifications/'))) return;

  if (method === 'ping') {
    if (!isNotification) reply(id, {});
    return;
  }

  if (method === 'tools/list') {
    if (isNotification) return;
    reply(id, { tools: TOOLS });
    return;
  }

  if (method === 'tools/call') {
    if (isNotification) return;
    const name = params?.name;
    const args = params?.arguments || {};
    if (!TOOLS.some((t) => t.name === name)) {
      reply(id, { content: [{ type: 'text', text: `未知工具：${name}` }], isError: true });
      return;
    }
    try {
      const out = callTool(name, args);
      const isError = out && typeof out === 'object' && typeof out.error === 'string' && Object.keys(out).length === 1;
      reply(id, { content: [{ type: 'text', text: typeof out === 'string' ? out : JSON.stringify(out, null, 2) }], isError: Boolean(isError) });
    } catch (e) {
      reply(id, { content: [{ type: 'text', text: `执行出错：${e.message}` }], isError: true });
    }
    return;
  }

  if (!isNotification) replyError(id, -32601, `Method not found: ${method}`);
}

const rl = createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on('line', (line) => {
  const text = line.trim();
  if (!text) return;
  let msg;
  try {
    msg = JSON.parse(text);
  } catch {
    replyError(null, -32700, 'Parse error');
    return;
  }
  handleMessage(msg);
});
