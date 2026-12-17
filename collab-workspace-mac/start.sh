#!/usr/bin/env bash
set -euo pipefail
cd "$(cd "$(dirname "$0")" && pwd)"
echo "Collab Workspace Mac → http://127.0.0.1:8765"
node server.js
