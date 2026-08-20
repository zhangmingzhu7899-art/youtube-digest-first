#!/bin/bash
# 口播选题工坊 - 一键启动脚本（macOS 双击运行）
# 作用：启动本地服务器并自动打开浏览器。
# 提示：如果双击后没有反应，右键点击本文件 -> 打开（首次需要确认）。

cd "$(dirname "$0")"

echo "======================================"
echo "  🎬 口播选题工坊 正在启动..."
echo "  如果浏览器没有自动打开，请手动访问："
echo "  http://localhost:8790"
echo "  使用完毕后，回到本窗口按 Ctrl+C 停止。"
echo "======================================"

sleep 1

# 自动打开浏览器（macOS）
if command -v open >/dev/null 2>&1; then
  open "http://localhost:8790"
fi

# 启动服务器（前台运行，Ctrl+C 停止）
node server.js
