import assert from 'node:assert/strict';
import test from 'node:test';
import { parseCsv, buildMessages } from '../plugins/heysteff/skills/heysteff-automate/scripts/bulk-send.mjs';

const options = { template: 'pedido', lang: 'es' };
test('cuenta cada destino una sola vez y conserva el orden', () => {
  const rows = parseCsv('to,param1, param2\nA, Ana,uno\nB,Ben,dos\n A ,Ana,uno\n,Sin,dato');
  const messages = buildMessages(rows, options);
  assert.deepEqual(messages.map(m => m.to), ['A', 'B']);
  assert.deepEqual(messages[0].template.body_params, ['Ana','uno']);
});

test('bloquea todo el lote si hay contenido distinto para un mismo destino', () => {
  assert.throws(() => buildMessages(parseCsv('to,param1\nA,Ana\nA,Otra'), options), /parámetros diferentes/);
});

import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
test('el catálogo apunta a un plugin instalable y el preflight funciona sin CLI', () => {
  const json = path => JSON.parse(readFileSync(new URL('../' + path, import.meta.url)));
  const entry = json('.claude-plugin/marketplace.json').plugins.find(p => p.name === 'heysteff');
  assert.equal(json(entry.source + '/.claude-plugin/plugin.json').name, entry.name);
  const result = execFileSync('/bin/sh', ['plugins/heysteff/scripts/preflight.sh'], { env: { PATH: '/nonexistent' } });
  assert.match(String(result), /CLI no está instalada/);
});
