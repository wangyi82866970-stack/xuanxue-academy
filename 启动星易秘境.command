#!/bin/bash
cd "$(dirname "$0")"
PORT=8765
echo "✦ 正在启动「星易秘境 · 东西方玄学互动学院」本地服务 (http://localhost:$PORT)..."
(sleep 1 && open "http://localhost:$PORT") &
python3 -m http.server "$PORT"
