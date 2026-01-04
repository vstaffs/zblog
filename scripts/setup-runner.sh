#!/bin/bash

# GitHub Actions Self-hosted Runner 安装脚本 (macOS)
# 使用方法: ./setup-runner.sh

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}   GitHub Actions Self-hosted Runner 安装脚本${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

# 检查参数
if [ -z "$1" ] || [ -z "$2" ]; then
    echo -e "${YELLOW}使用方法:${NC}"
    echo "  ./setup-runner.sh <GITHUB_REPO_URL> <RUNNER_TOKEN>"
    echo ""
    echo -e "${YELLOW}获取 Runner Token:${NC}"
    echo "  1. 访问你的 GitHub 仓库"
    echo "  2. Settings -> Actions -> Runners -> New self-hosted runner"
    echo "  3. 复制 token"
    echo ""
    exit 1
fi

GITHUB_REPO_URL=$1
RUNNER_TOKEN=$2
RUNNER_DIR="$HOME/actions-runner"

# 创建 runner 目录
echo -e "${YELLOW}创建 runner 目录...${NC}"
mkdir -p $RUNNER_DIR
cd $RUNNER_DIR

# 下载最新的 runner
echo -e "${YELLOW}下载 GitHub Actions Runner...${NC}"
RUNNER_VERSION=$(curl -s https://api.github.com/repos/actions/runner/releases/latest | grep '"tag_name":' | sed -E 's/.*"v([^"]+)".*/\1/')
echo "最新版本: v$RUNNER_VERSION"

curl -o actions-runner-osx-arm64.tar.gz -L "https://github.com/actions/runner/releases/download/v${RUNNER_VERSION}/actions-runner-osx-arm64-${RUNNER_VERSION}.tar.gz"

# 解压
echo -e "${YELLOW}解压 runner...${NC}"
tar xzf actions-runner-osx-arm64.tar.gz
rm actions-runner-osx-arm64.tar.gz

# 配置 runner
echo -e "${YELLOW}配置 runner...${NC}"
./config.sh --url $GITHUB_REPO_URL --token $RUNNER_TOKEN --name "macos-runner" --labels "self-hosted,macOS,ARM64" --unattended

# 创建 launchd 服务
echo -e "${YELLOW}创建 launchd 服务...${NC}"
cat > ~/Library/LaunchAgents/com.github.actions.runner.plist << EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>Label</key>
    <string>com.github.actions.runner</string>
    <key>ProgramArguments</key>
    <array>
        <string>${RUNNER_DIR}/run.sh</string>
    </array>
    <key>WorkingDirectory</key>
    <string>${RUNNER_DIR}</string>
    <key>RunAtLoad</key>
    <true/>
    <key>KeepAlive</key>
    <true/>
    <key>StandardOutPath</key>
    <string>${RUNNER_DIR}/runner.log</string>
    <key>StandardErrorPath</key>
    <string>${RUNNER_DIR}/runner.error.log</string>
</dict>
</plist>
EOF

# 启动服务
echo -e "${YELLOW}启动 runner 服务...${NC}"
launchctl load ~/Library/LaunchAgents/com.github.actions.runner.plist

echo ""
echo -e "${GREEN}✅ GitHub Actions Runner 安装完成!${NC}"
echo ""
echo -e "${BLUE}Runner 信息:${NC}"
echo "  目录: $RUNNER_DIR"
echo "  名称: macos-runner"
echo "  标签: self-hosted, macOS, ARM64"
echo ""
echo -e "${YELLOW}常用命令:${NC}"
echo "  查看状态: launchctl list | grep github"
echo "  停止服务: launchctl unload ~/Library/LaunchAgents/com.github.actions.runner.plist"
echo "  启动服务: launchctl load ~/Library/LaunchAgents/com.github.actions.runner.plist"
echo "  查看日志: tail -f $RUNNER_DIR/runner.log"
echo ""

