import { rewritePluginRoot } from './translate.mjs';

const BASE = '.throughline';

export function emitClaude(model) {
  const files = [];
  for (const skill of model.skills) {
    files.push({
      path: `.claude/skills/${skill.name}/SKILL.md`,
      content: rewritePluginRoot(skill.raw, BASE),
    });
  }
  for (const command of model.commands) {
    files.push({
      path: `.claude/commands/${command.name}.md`,
      content: rewritePluginRoot(command.raw, BASE),
    });
  }
  files.push({ path: '.mcp.json', content: `${JSON.stringify(model.mcp, null, 2)}\n` });
  return files;
}
