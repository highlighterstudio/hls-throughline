import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TEXT = /\.(json|toml|md|mdc)$/;

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });
}

test('all shipped MCP runtime references use the supported exact version', () => {
  const files = [join(ROOT, '.mcp.json'), ...walk(join(ROOT, 'adapters')).filter((path) => TEXT.test(path))];
  const matching = files.filter((path) => readFileSync(path, 'utf8').includes('figma-console-mcp@'));
  assert.ok(matching.length >= 3, 'expected source plus generated runtime references');
  for (const path of matching) {
    const body = readFileSync(path, 'utf8');
    assert.doesNotMatch(body, /figma-console-mcp@latest/, path);
    assert.match(body, /figma-console-mcp@1\.35\.0/, path);
  }
});
