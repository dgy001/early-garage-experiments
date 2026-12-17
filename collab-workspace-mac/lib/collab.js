const { loadConfig } = require('./config');

function buildAgentsMd(config) {
  const { collab } = config;
  const local = collab.localIdentity || 'windows';
  const partner = collab.partnerIdentity || 'mac';
  const localPaths = (collab.localPaths || ['frontend/']).join('、');
  const partnerPaths = (collab.partnerPaths || ['backend/']).join('、');
  const extra = collab.extraRules || '';

  return `# 项目协作规则

## 分工
- ${local}：${localPaths}
- ${partner}：${partnerPaths}

## 编辑文件流程（必须遵守）
1. 编辑前先 Read \`.editing.json\`
2. 若目标文件已在列表中且 user 不是自己 → 禁止编辑，换文件或等待
3. 开始编辑：在 \`.editing.json\` 登记路径和 user
4. 编辑完成：从 \`.editing.json\` 删除该条目

## 额外规则
${extra}
`;
}

function buildCursorRule() {
  return `---
description: 多人协作规则
alwaysApply: true
---

- 编辑前必须先 Read \`.editing.json\`
- 开始编辑时在 \`.editing.json\` 登记，完成后删除
- 已被占用的文件禁止编辑
- 遵守 AGENTS.md 中的目录分工
`;
}

function buildCollabFiles(config) {
  const agentsMd = buildAgentsMd(config);
  return {
    'AGENTS.md': agentsMd,
    'CLAUDE.md': '@AGENTS.md\n',
    '.editing.json': '{}\n',
    '.cursorignore': `node_modules/
dist/
build/
.next/
.git/
coverage/
`,
    '.cursor/rules/collab.mdc': buildCursorRule(),
  };
}

module.exports = { buildCollabFiles, buildAgentsMd };
