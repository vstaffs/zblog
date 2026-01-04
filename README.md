# Zero.blog - 现代个人博客

一个使用 **Vike (React SSR/SSG)** + **Go** 构建的现代化个人博客系统，真正的 SEO 友好。

## 架构

```
┌─────────────────────────────────────────────────────────────┐
│                        构建时                                │
│  Vike 预渲染 → 生成完整 HTML 文件（包含 meta 标签、内容）       │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                        运行时                                │
│  Go 后端托管静态 HTML + 提供 API                              │
│  爬虫直接获取预渲染的 HTML                                    │
│  用户访问时 React 接管交互                                    │
└─────────────────────────────────────────────────────────────┘
```

## SEO 特性

| 特性 | 说明 |
|------|------|
| 预渲染 (SSG) | 构建时生成完整 HTML |
| Meta 标签 | 每个页面有独立的 title、description、og 标签 |
| Sitemap | 自动生成 sitemap.xml |
| 语义化 | 正确使用 h1-h6、article、section 等 |
| 快速加载 | 静态 HTML，首屏极快 |

## 技术栈

### 前端
- **Vike** - React SSR/SSG 框架
- **Vite + React 18** - 快速开发体验
- **TypeScript** - 类型安全
- **Tailwind CSS v4** - 现代 CSS 框架
- **Lucide React** - 图标库

### 后端
- **Go + Gin** - 高性能 HTTP 服务
- **SQLite** - 轻量级数据库

## 项目结构

```
zsai001/
├── frontend/              # Vike + React 前端
│   ├── pages/             # 页面路由 (Vike 文件路由)
│   │   ├── +Layout.tsx    # 全局布局
│   │   ├── +Head.tsx      # 全局 Head
│   │   ├── index/         # 首页
│   │   ├── articles/      # 文章列表
│   │   │   └── @slug/     # 文章详情 (动态路由)
│   │   └── about/         # 关于页面
│   ├── src/
│   │   ├── components/    # 可复用组件
│   │   └── lib/           # 工具函数
│   └── dist/              # 构建产物 (预渲染 HTML)
├── backend/               # Go 后端服务
│   ├── handlers/          # HTTP 处理器
│   ├── models/            # 数据模型
│   ├── database/          # 数据库操作
│   └── main.go
├── dev.sh                 # 一键启动脚本
└── README.md
```

## 快速开始

### 前置要求

- Node.js 18+
- Go 1.21+
- GCC (用于 SQLite)

### 开发模式

```bash
./dev.sh
```

访问 **http://localhost:5173** - Vike 开发服务器（SSR + HMR）

### 生产部署

```bash
# 1. 构建前端
cd frontend
npm run build

# 2. 构建后端
cd ../backend
go build -o blog-server .

# 3. 运行
GO_ENV=production ./blog-server
```

访问 **http://localhost:8080**

## API 接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/articles | 获取文章列表 |
| GET | /api/articles/:slug | 获取文章详情 |
| GET | /sitemap.xml | 站点地图 |
| GET | /robots.txt | robots 文件 |

## 页面路由

| 路径 | 说明 | 预渲染 |
|------|------|--------|
| / | 首页 | ✅ |
| /articles | 文章列表 | ✅ |
| /articles/:slug | 文章详情 | ✅ (每篇文章) |
| /about | 关于页面 | ✅ |

## 环境变量

| 变量 | 说明 | 默认值 |
|------|------|--------|
| PORT | 服务端口 | 8080 |
| DB_PATH | 数据库路径 | ./blog.db |
| GO_ENV | 环境 | development |
| DIST_DIR | 前端构建目录 | ../frontend/dist/client |
| API_URL | API 地址 (构建时) | http://localhost:8080 |

## 特性

- ✨ 深色/浅色主题切换
- 📱 完全响应式布局
- 🔍 **真正的 SEO 友好** (预渲染 HTML)
- ⚡ 页面加载动画
- 🎨 Tailwind CSS v4
- 📝 Markdown 风格排版

## License

MIT
