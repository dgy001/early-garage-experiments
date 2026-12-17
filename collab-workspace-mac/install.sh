#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT"

echo "== Collab Workspace Mac 安装 =="
echo "   目录: $ROOT"

command -v node >/dev/null 2>&1 || { echo "请先安装 Node.js 18+: https://nodejs.org/"; exit 1; }

mkdir -p data uploads "$HOME/.ssh"
chmod 700 "$HOME/.ssh"

if [[ ! -f data/config.json ]]; then
  cp data/config.default.json data/config.json
  python3 - <<'PY' 2>/dev/null || node - <<'PY'
import json, pathlib
p = pathlib.Path("data/config.json")
cfg = json.loads(p.read_text(encoding="utf-8"))
cfg["connection"]["privateKeyPath"] = str(pathlib.Path.home() / ".ssh" / "id_ed25519_collab")
p.write_text(json.dumps(cfg, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
PY
  echo "已创建 data/config.json"
fi

npm install
echo ""
echo "安装完成。运行: ./start.sh"
echo "浏览器: http://127.0.0.1:8765"
