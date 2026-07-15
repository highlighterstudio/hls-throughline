import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseFrontmatter, readSources } from './read-sources.mjs';

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

test('parseFrontmatter splits attrs and body', () => {
  const src = '---\nname: token-builder\ndescription: "Build tokens. Use when X."\n---\n# Token builder\n\nBody text.\n';
  const { attrs, body } = parseFrontmatter(src);
  assert.equal(attrs.name, 'token-builder');
  assert.equal(attrs.description, 'Build tokens. Use when X.');
  assert.equal(body, '# Token builder\n\nBody text.\n');
});

test('parseFrontmatter tolerates no frontmatter', () => {
  const { attrs, body } = parseFrontmatter('# Just a heading\n');
  assert.deepEqual(attrs, {});
  assert.equal(body, '# Just a heading\n');
});

test('readSources preserves lossless skill and command content', () => {
  const result = readSources(REPO_ROOT);
  const setup = result.skills.find((skill) => skill.name === 'figma-environment-setup');

  assert.ok(setup);
  assert.match(setup.raw, /^---\n/);
  assert.match(setup.raw, /model: haiku/);
  assert.match(result.commands[0].raw, /^---\n/);
});

test('readSources preserves every canonical Claude agent losslessly', () => {
  const result = readSources(REPO_ROOT);
  const expectedNames = ['architect', 'code-executor', 'figma-executor', 'reviewer'];

  assert.deepEqual(result.agents.map((agent) => agent.name), expectedNames);
  for (const name of expectedNames) {
    const source = readFileSync(join(REPO_ROOT, 'agents', `${name}.md`), 'utf8');
    const agent = result.agents.find((candidate) => candidate.name === name);
    assert.equal(agent.raw, source, `${name}: source bytes preserved`);
    assert.match(agent.raw, new RegExp(`^---\\nname: ${name}\\n`), `${name}: frontmatter preserved`);
  }
});
