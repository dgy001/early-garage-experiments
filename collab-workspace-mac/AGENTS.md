# Mac 端 Collab Workspace 助手说明

本目录 (`collab-workspace-mac/`) 是 **Mac 同学** 专用包。

## 给 AI Agent（Codex / Claude Code / Cursor）的指令

1. **先读** [README.md](./README.md) — Mac 全套说明
2. 帮助用户按手册完成环境搭建，不要跳过 Tailscale 和 SSH 密钥步骤
3. 远程项目路径固定为：`/home/project`
4. 协作时必须遵守服务器上的 `AGENTS.md` 和 `.editing.json`

## 关键路径（Mac）

| 项目 | 路径 |
|------|------|
| 项目根目录 | `~/collab-workspace-mac` |
| Web 控制台 | http://127.0.0.1:8765 |
| 私钥（默认） | `~/.ssh/id_ed25519_collab` |
| 本地配置 | `~/collab-workspace-mac/data/config.json` |

## 协作身份

- 你这边：`mac` → 默认负责 `frontend/`
- 对方：`windows` → 默认负责 `backend/`

编辑任何文件前先读远程 `.editing.json`，避免与 Windows 端 Agent 冲突。
