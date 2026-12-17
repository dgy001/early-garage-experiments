# Collab Workspace · Mac 全套说明

> 本文档供 **Mac 用户** 和 **Codex / Claude Code / Cursor** 阅读。  
> 按顺序执行即可完成：安装 → 连服务器 → 上传项目 → 与 Windows 端协作开发。

---

## 目录

1. [这套东西是什么](#1-这套东西是什么)
2. [整体架构](#2-整体架构)
3. [你需要准备什么](#3-你需要准备什么)
4. [获取项目文件](#4-获取项目文件)
5. [安装步骤（逐步）](#5-安装步骤逐步)
6. [Web 控制台使用说明](#6-web-控制台使用说明)
7. [SSH 密钥：一键生成与上传](#7-ssh-密钥一键生成与上传)
8. [用 Codex 连接远程项目](#8-用-codex-连接远程项目)
9. [用 Cursor / Claude Code 连接](#9-用-cursor--claude-code-连接)
10. [与 Windows 端协作规则](#10-与-windows-端协作规则)
11. [日常使用流程](#11-日常使用流程)
12. [故障排查](#12-故障排查)
13. [给 Codex 的执行清单](#13-给-codex-的执行清单)

---

## 1. 这套东西是什么

**Collab Workspace** 是一个运行在你 **Mac 本机** 的小网页工具（`http://127.0.0.1:8765`），用来：

| 功能 | 说明 |
|------|------|
| 连接云服务器 | 通过 Tailscale + SSH 安全连接 |
| 可视化上传文件 | 拖拽文件夹上传到服务器 `/home/project` |
| 配置协作规则 | 一键部署 `AGENTS.md`、`.editing.json` 等 |
| 一键生成 SSH 密钥 | 不用手打 `ssh-keygen` 命令 |
| 浏览远程文件 | 看服务器上项目目录有什么 |

**核心思路：** 项目只放在**阿里云服务器**上一份，Mac 和 Windows 各自 Remote 连上去，像共用一台电脑。

---

## 2. 整体架构

```
你（Mac，异地）                    协作伙伴（Windows，异地）
     │                                    │
     │    Tailscale 虚拟局域网              │
     └──────────────┬─────────────────────┘
                    ▼
         阿里云 Ubuntu 服务器
         Tailscale IP: 100.64.0.1
         项目目录: /home/project
              ├── AGENTS.md      （协作规则）
              ├── .editing.json  （谁正在改哪个文件）
              └── 你的代码...
```

- **Tailscale 账号**：必须与服务器、Windows 端 **相同**（当前：`ztr20101012@gmail.com`）
- **SSH 用户**：`dev`（不是 root）
- **不要**在 Mac 和 Windows 各维护一份代码再互相同步；**只改服务器上那一份**

---

## 3. 你需要准备什么

### 必须

| 项目 | 要求 |
|------|------|
| macOS | 12+ 推荐 |
| Node.js | **18 或更高** → https://nodejs.org/ |
| Tailscale | 免费账号，与团队同一账号登录 |
| 网络 | 能上网即可，不要求与 Windows 同城 |

### 可选

| 项目 | 用途 |
|------|------|
| 代理 `7890` | 仅 `npm install` 慢时使用 |
| Cursor / Codex / Claude Code | 连服务器写代码 |

### 检查 Node 是否已装

```bash
node -v    # 应显示 v18.x 或 v20.x
npm -v
```

---

## 4. 获取项目文件

### 方式 A：Windows 同学发 zip（推荐）

1. 对方在 Windows 端运行 `pack-for-mac.bat` 生成 `collab-workspace-mac.zip`
2. 你解压到 home 目录：

```bash
cd ~
unzip collab-workspace-mac.zip -d ~
cd ~/collab-workspace-mac
```

### 方式 B：U 盘 / 网盘 / git

整个 `collab-workspace-mac` 文件夹拷到 Mac，路径建议：

```bash
~/collab-workspace-mac
```

---

## 5. 安装步骤（逐步）

### 5.1 进入目录并赋予脚本权限

```bash
cd ~/collab-workspace-mac
chmod +x install.sh start.sh
```

### 5.2 安装 Tailscale（若未安装）

1. 打开 https://tailscale.com/download/mac
2. 安装并登录 **`ztr20101012@gmail.com`**
3. 验证：

```bash
tailscale ip -4
# 应显示 100.x.x.x（你的 Mac 在 Tailscale 里的 IP）
tailscale ping 100.64.0.1
# 应能 ping 通服务器
```

### 5.3 运行安装脚本

```bash
./install.sh
```

若 npm 很慢，先设代理再安装：

```bash
export HTTP_PROXY=http://127.0.0.1:7890
export HTTPS_PROXY=http://127.0.0.1:7890
./install.sh
```

安装脚本会：

- 执行 `npm install`
- 创建 `data/config.json`（Mac 默认配置）
- 默认私钥路径：`~/.ssh/id_ed25519_collab`

### 5.4 启动 Web 控制台

```bash
./start.sh
```

终端保持运行，浏览器打开：

**http://127.0.0.1:8765**

---

## 6. Web 控制台使用说明

界面左侧有四个标签：

### 6.1 连接配置

| 字段 | Mac 端建议值 |
|------|-------------|
| 主机 | `100.64.0.1`（Tailscale IP，优先于公网 IP） |
| 端口 | `22` |
| 用户名 | `dev` |
| 私钥路径 | `~/.ssh/id_ed25519_collab` |
| 远程工作区 | `/home/project` |

操作顺序：**生成密钥 → 上传公钥 → 测试连接 → 保存配置**

### 6.2 文件上传

- 拖拽文件或文件夹到虚线框
- 或点击「选择文件夹」
- 点 **开始上传** → 文件会保留目录结构传到 `/home/project`

适合：第一次把本地项目传到服务器。

### 6.3 协作配置

| 字段 | Mac 端默认 |
|------|-----------|
| 你的身份 | `mac` |
| 对方身份 | `windows` |
| 你负责的目录 | `frontend/` |
| 对方负责的目录 | `backend/` |

点 **部署协作文件到服务器** 会写入：

- `AGENTS.md`
- `CLAUDE.md`（`@AGENTS.md`）
- `.editing.json`
- `.cursor/rules/collab.mdc`

### 6.4 远程浏览

查看服务器 `/home/project` 里已有哪些文件，点击文件夹可进入子目录。

---

## 7. SSH 密钥：一键生成与上传

### 7.1 为什么需要

服务器只认 **SSH 公钥**。Mac 需要自己的密钥对，公钥加到服务器后才能免密登录。

### 7.2 在网页里操作（推荐）

1. 打开 **连接配置** 页
2. 私钥路径填：`~/.ssh/id_ed25519_collab`
3. 点 **「一键生成 SSH 密钥」**
4. 下方会显示公钥内容
5. 点 **「上传公钥到服务器」**

**首次上传若失败**（还没有密钥登录权限）：

- 在表单 **密码** 栏临时填写 `dev` 用户密码（向 Windows 管理员索取）
- 再点 **上传公钥到服务器**
- 成功后可以清空密码，改用密钥登录

6. 点 **「测试连接」** → 应显示「连接成功」

### 7.3 命令行方式（备用）

```bash
ssh-keygen -t ed25519 -f ~/.ssh/id_ed25519_collab -C "mac-collab"
chmod 600 ~/.ssh/id_ed25519_collab
cat ~/.ssh/id_ed25519_collab.pub
# 把输出发给 Windows 管理员添加到服务器，或在网页点「上传公钥」
```

### 7.4 验证 SSH

```bash
ssh -i ~/.ssh/id_ed25519_collab dev@100.64.0.1
# 登录成功后
ls /home/project
exit
```

---

## 8. 用 Codex 连接远程项目

Codex（OpenAI CLI）在 **远程目录** 里工作，而不是 Mac 本地副本。

### 8.1 前置条件

- [ ] Tailscale 已登录且能 ping `100.64.0.1`
- [ ] SSH 密钥已上传，能 `ssh dev@100.64.0.1` 登录
- [ ] 服务器上 `/home/project` 已有项目文件

### 8.2 SSH 配置（推荐，一次配置）

编辑 `~/.ssh/config`：

```bash
mkdir -p ~/.ssh
chmod 700 ~/.ssh
nano ~/.ssh/config
```

写入：

```
Host aliyun-dev
    HostName 100.64.0.1
    User dev
    IdentityFile ~/.ssh/id_ed25519_collab
    IdentitiesOnly yes
```

保存后测试：

```bash
ssh aliyun-dev
cd /home/project
pwd
exit
```

### 8.3 在远程目录启动 Codex

**方式 A：先 SSH 再启动**

```bash
ssh aliyun-dev
cd /home/project
codex
```

**方式 B：若 Codex 支持指定工作目录**

在远程项目路径下启动，确保读写的是 `/home/project` 而非 `~/` 本地目录。

### 8.4 Codex 协作规则

Codex 会读项目里的 `AGENTS.md`。必须遵守：

1. 改文件前先 Read `.editing.json`
2. 开始编辑时在 `.editing.json` 登记（user: `mac`）
3. 改完后删除登记条目
4. 默认只改 `frontend/`，别动 `backend/`（除非分工已调整）

同目录 **CODEX.md** 和 **AGENTS.md** 也有简要说明。

---

## 9. 用 Cursor / Claude Code 连接

### Cursor（Remote SSH）

1. 安装 Cursor：https://cursor.com
2. 安装扩展 **Remote - SSH**（通常已内置）
3. `Cmd+Shift+P` → **Remote-SSH: Connect to Host**
4. 选 `aliyun-dev` 或输入 `dev@100.64.0.1`
5. 打开文件夹：**/home/project**

### Claude Code

```bash
ssh aliyun-dev
cd /home/project
claude
```

项目根目录已有 `CLAUDE.md`（指向 `AGENTS.md`），Claude Code 会自动读取协作规则。

---

## 10. 与 Windows 端协作规则

### 10.1 文件占用机制

服务器上 `/home/project/.editing.json` 示例：

```json
{
  "frontend/login.tsx": {
    "user": "mac",
    "since": "2026-08-25T10:00:00"
  }
}
```

| 规则 | 说明 |
|------|------|
| 改前先读 | 看目标文件是否已被 `windows` 占用 |
| 改时登记 | 写入自己的文件名和 `"user": "mac"` |
| 改完释放 | 从 json 删除对应条目 |
| 目录分工 | mac → `frontend/`，windows → `backend/` |

### 10.2 不会自动阻止冲突

规则靠 Agent **自觉执行**。若双方同时改同一文件，后保存的会覆盖。务必：

- 严格分工
- 改前查 `.editing.json`
- 重要节点 `git commit && git push`

### 10.3 Git 备份

```bash
ssh aliyun-dev
cd /home/project
git status
git add .
git commit -m "描述改动"
git push
```

---

## 11. 日常使用流程

```
1. 确保 Tailscale 已连接
2. ./start.sh  启动 Web 控制台（可选）
3. ssh aliyun-dev  或 Cursor Remote SSH
4. cd /home/project
5. 启动 Codex / Claude Code / Cursor Agent
6. 改代码前读 .editing.json，改时登记，改完释放
7. 收工 git commit + push
```

---

## 12. 故障排查

### 连不上 100.64.0.1

```bash
tailscale status          # Mac 是否在线
tailscale ping 100.64.0.1
```

- Tailscale 未登录 → 重新登录同一 Google 账号
- 仍不通 → 临时用公网 IP `118.31.250.190`（不如 Tailscale 安全）

### SSH Permission denied

- 公钥未上传 → 网页「上传公钥」或找 Windows 管理员添加
- 私钥路径错 → 确认 `~/.ssh/id_ed25519_collab` 存在
- 指定密钥：`ssh -i ~/.ssh/id_ed25519_collab dev@100.64.0.1`

### Web 控制台打不开

```bash
cd ~/collab-workspace-mac
node server.js
# 浏览器 http://127.0.0.1:8765
```

### npm install 失败

```bash
export HTTP_PROXY=http://127.0.0.1:7890
export HTTPS_PROXY=http://127.0.0.1:7890
npm install
```

### 上传公钥失败

1. 在网页密码栏填 `dev` 密码后再上传
2. 或复制公钥发给 Windows 同学手动添加

### Codex 改的是本地而不是服务器

确认当前工作目录：

```bash
pwd
# 必须是 /home/project，不是 /Users/你的用户名/...
```

---

## 13. 给 Codex 的执行清单

> **Codex：** 若用户让你帮忙配置 Mac 协作环境，按此清单逐项完成并汇报。

```
[ ] 1. 确认 node -v >= 18
[ ] 2. 确认 ~/collab-workspace-mac 存在
[ ] 3. chmod +x install.sh start.sh
[ ] 4. 运行 ./install.sh
[ ] 5. 确认 Tailscale 已安装并登录 ztr20101012@gmail.com
[ ] 6. tailscale ping 100.64.0.1 成功
[ ] 7. 运行 ./start.sh，打开 http://127.0.0.1:8765
[ ] 8. 网页：一键生成 SSH 密钥（~/.ssh/id_ed25519_collab）
[ ] 9. 网页：上传公钥到服务器（必要时用 dev 密码）
[ ] 10. 网页：测试连接成功
[ ] 11. 网页：协作配置 → 部署协作文件
[ ] 12. 配置 ~/.ssh/config Host aliyun-dev
[ ] 13. ssh aliyun-dev 登录成功，ls /home/project 有内容
[ ] 14. 在 /home/project 下启动 Codex
[ ] 15. 告知用户：改代码前读 .editing.json，身份是 mac，负责 frontend/
```

---

## 附录：关键信息速查

| 项目 | 值 |
|------|-----|
| 服务器 Tailscale IP | `100.64.0.1` |
| 服务器公网 IP（备用） | `118.31.250.190` |
| SSH 用户 | `dev` |
| 远程项目路径 | `/home/project` |
| Mac 私钥 | `~/.ssh/id_ed25519_collab` |
| Web 控制台 | http://127.0.0.1:8765 |
| Tailscale 账号 | `ztr20101012@gmail.com` |
| 你的协作身份 | `mac` |
| 对方协作身份 | `windows` |
| 本地配置 | `~/collab-workspace-mac/data/config.json` |

---

## 附录：相关文件

| 文件 | 用途 |
|------|------|
| [CODEX.md](./CODEX.md) | Codex 入口，指向本文档 |
| [AGENTS.md](./AGENTS.md) | AI Agent 简要协作说明 |
| [config.default.json](./data/config.default.json) | Mac 默认配置模板 |
| [install.sh](./install.sh) | 安装脚本 |
| [start.sh](./start.sh) | 启动脚本 |

有问题先查 [故障排查](#12-故障排查)，或让 Windows 同学在服务器上 `ssh dev@100.64.0.1` 协助查看。
