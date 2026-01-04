#!/bin/bash

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}       Zero.blog 开发环境启动脚本${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

# 获取脚本所在目录
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# 清理函数
cleanup() {
    echo ""
    echo -e "${YELLOW}正在停止服务...${NC}"
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    echo -e "${GREEN}✓ 服务已停止${NC}"
    exit 0
}

# 捕获退出信号
trap cleanup SIGINT SIGTERM

# 检查依赖
check_dependencies() {
    echo -e "${YELLOW}检查依赖...${NC}"
    
    if ! command -v go &> /dev/null; then
        echo -e "${RED}✗ Go 未安装${NC}"
        exit 1
    fi
    echo -e "${GREEN}✓ Go $(go version | awk '{print $3}')${NC}"
    
    if ! command -v node &> /dev/null; then
        echo -e "${RED}✗ Node.js 未安装${NC}"
        exit 1
    fi
    echo -e "${GREEN}✓ Node.js $(node -v)${NC}"
    
    if ! command -v npm &> /dev/null; then
        echo -e "${RED}✗ npm 未安装${NC}"
        exit 1
    fi
    echo -e "${GREEN}✓ npm $(npm -v)${NC}"
    
    echo ""
}

# 安装前端依赖
install_frontend_deps() {
    if [ ! -d "frontend/node_modules" ]; then
        echo -e "${YELLOW}安装前端依赖...${NC}"
        cd frontend && npm install --legacy-peer-deps && cd ..
        echo -e "${GREEN}✓ 前端依赖安装完成${NC}"
        echo ""
    fi
}

# 构建后端
build_backend() {
    echo -e "${YELLOW}构建后端...${NC}"
    cd backend
    go build -o blog-server . 2>&1
    if [ $? -ne 0 ]; then
        echo -e "${RED}✗ 后端构建失败${NC}"
        exit 1
    fi
    cd ..
    echo -e "${GREEN}✓ 后端构建完成${NC}"
    echo ""
}

# 启动后端
start_backend() {
    echo -e "${YELLOW}启动后端 API 服务 (端口 8080)...${NC}"
    cd backend
    ./blog-server &
    BACKEND_PID=$!
    cd ..
    sleep 1
    
    if ps -p $BACKEND_PID > /dev/null 2>&1; then
        echo -e "${GREEN}✓ 后端服务已启动 (PID: $BACKEND_PID)${NC}"
    else
        echo -e "${RED}✗ 后端服务启动失败${NC}"
        exit 1
    fi
}

# 启动前端 (Vike dev server)
start_frontend() {
    echo -e "${YELLOW}启动前端 Vike 开发服务器 (端口 5173)...${NC}"
    cd frontend
    npm run dev &
    FRONTEND_PID=$!
    cd ..
    sleep 3
    
    if ps -p $FRONTEND_PID > /dev/null 2>&1; then
        echo -e "${GREEN}✓ 前端服务已启动 (PID: $FRONTEND_PID)${NC}"
    else
        echo -e "${RED}✗ 前端服务启动失败${NC}"
        exit 1
    fi
}

# 主流程
check_dependencies
install_frontend_deps
build_backend
start_backend
start_frontend

echo ""
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}✓ 开发环境启动完成！${NC}"
echo ""
echo -e "  ${BLUE}前端 (SSR): http://localhost:5173${NC}"
echo -e "  后端 API:  http://localhost:8080/api/articles"
echo ""
echo -e "  ${YELLOW}Vike 自动处理 SSR，直接访问 :5173 即可${NC}"
echo ""
echo -e "${YELLOW}按 Ctrl+C 停止所有服务${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"

# 等待子进程
wait
