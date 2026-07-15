import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emitClaude } from './emit-claude.mjs';

const model = {
  mcp: { mcpServers: { 'figma-console': { command: 'npx', args: ['-y', 'figma-console-mcp@1.35.0'] } } },
  skills: [{ name: 'setup', raw: '---\nname: setup\ndescription: Setup\nmodel: haiku\n---\nRead ${CLAUDE_PLUGIN_ROOT}/references/x.md\n' }],
  commands: [{ name: 'start', raw: '---\ndescription: Start\n---\nInvoke `setup`.\n' }],
};

test('emits project Claude skills, commands, and pinned MCP config losslessly', () => {
  const files = emitClaude(model);
  const skill = files.find((file) => file.path === '.claude/skills/setup/SKILL.md');
  const command = files.find((file) => file.path === '.claude/commands/start.md');
  const mcp = files.find((file) => file.path === '.mcp.json');
  assert.match(skill.content, /model: haiku/);
  assert.match(skill.content, /\.throughline\/references\/x\.md/);
  assert.doesNotMatch(skill.content, /CLAUDE_PLUGIN_ROOT/);
  assert.match(command.content, /Invoke `setup`/);
  assert.match(mcp.content, /figma-console-mcp@1\.35\.0/);
});
