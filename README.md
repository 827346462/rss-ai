# RSS AI 信息系统

基于 RSS Parser 的个人 AI 信息获取系统 - 无需 Docker，直接解析 RSS 订阅源。

## 功能特性

- **直接 RSS 解析**: 使用 rss-parser 直接抓取和解析 RSS/Atom 源
- **MCP Server**: 为 AI (MiniMax Code Plan) 提供 RSS 数据查询接口
- **API Gateway**: RESTful API，支持搜索、导出等功能
- **内置订阅源**: 预配置 92 个高质量技术博客
- **Web 界面**: 类似微博的信息流阅读界面
- **趋势分析**: 关键词提取和热门话题分析

## 技术架构

### 系统架构图

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           用户层 (User Layer)                           │
├─────────────────────────────────────────────────────────────────────────┤
│  ┌─────────────────┐           ┌─────────────────────────────────────┐ │
│  │   Web 浏览器     │           │     AI 助手 (MiniMax Code Plan)   │ │
│  │  (信息流阅读界面)  │           │         (MCP Client)              │ │
│  └────────┬────────┘           └──────────────┬──────────────────────┘ │
│           │                                    │                        │
│           │ HTTP                               │ MCP Protocol          │
│           │                                    │ (stdio)               │
│           ▼                                    ▼                        │
├─────────────────────────────────────────────────────────────────────────┤
│                        API Gateway 层                                   │
│  ┌──────────────────────────────────────────────────────────────────┐ │
│  │                        Hono Web Server                           │ │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │ │
│  │  │ Routes   │  │ Search   │  │ Trends   │  │ Export   │   │ │
│  │  │ /feeds   │  │ /search  │  │ /trends  │  │ /export  │   │ │
│  │  │ /articles│  │          │  │          │  │          │   │ │
│  │  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │ │
│  └──────────────────────────────────────────────────────────────────┘ │
│                                  │                                      │
│                                  ▼                                      │
│  ┌──────────────────────────────────────────────────────────────────┐ │
│  │                    RSS Client Service                           │ │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐ │ │
│  │  │ Feed Parser  │  │   Cache     │  │  Keyword Extractor      │ │ │
│  │  │ (rss-parser)│  │ (5min TTL)  │  │  (停用词过滤 + 频率统计)│ │ │
│  │  └─────────────┘  └─────────────┘  └─────────────────────────┘ │ │
│  └──────────────────────────────────────────────────────────────────┘ │
│                                  │                                      │
└──────────────────────────────────┼──────────────────────────────────────┘
                                   │
                                   ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                        数据源层 (Data Source)                           │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐            │
│  │  Tech    │  │   AI     │  │ Security │  │  Other   │            │
│  │  (85+)   │  │   (3)    │  │   (4)    │  │   (0)    │            │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘            │
│                                                                         │
│                    RSS/Atom Feed Sources (92 feeds)                     │
│         Simon Willison, Paul Graham, Gwern, etc.                     │
└─────────────────────────────────────────────────────────────────────────┘
```

### 信息流转

#### 输入 (Input)

| 类型 | 来源 | 描述 |
|------|------|------|
| RSS Feed | 92 个外部博客 | 定时抓取 RSS/Atom XML |
| 用户查询 | Web 界面 / API | 搜索关键词、筛选条件 |
| AI 请求 | MCP Protocol | 来自 AI 助手的工具调用 |

#### 处理 (Processing)

| 组件 | 功能 | 技术 |
|------|------|------|
| Feed Parser | 解析 RSS/Atom XML | rss-parser |
| Cache | 5分钟缓存，避免重复请求 | Map + setTimeout |
| Search | 内存全文搜索 | String.includes |
| Trends | 关键词提取 + 停用词过滤 | 正则 + 频率统计 |
| Summary | 抽取式摘要 | 句子截取 |

#### 输出 (Output)

| 组件 | 格式 | 用途 |
|------|------|------|
| Web 界面 | HTML/CSS/JS | 用户浏览 |
| REST API | JSON | 第三方调用 |
| MCP Tools | JSON (MCP Protocol) | AI 助手集成 |

### Web 界面功能

```
┌────────────────────────────────────────┐
│           📰 RSS 信息流                │
├────────────────────────────────────────┤
│  [最新] [技术] [AI] [安全] [趋势]      │
│  ┌──────────────────────────────────┐ │
│  │ 🔍 搜索文章...              [搜索] │ │
│  └──────────────────────────────────┘ │
│  ┌─────────────┬────────────────────┐ │
│  │  信息流     │  侧边栏            │ │
│  │             │                    │ │
│  │ ┌─────────┐ │  📂 分类           │ │
│  │ │ 文章卡片 │ │  - Tech (85)     │ │
│  │ │ - 标题  │ │  - AI (3)        │ │
│  │ │ - 来源   │ │  - Security (4)   │ │
│  │ │ - 摘要  │ │                    │ │
│  │ │ - 时间   │ │  🔥 热门关键词      │ │
│  │ └─────────┘ │  #AI #LLM #...   │ │
│  │             │                    │ │
│  └─────────────┴────────────────────┘ │
└────────────────────────────────────────┘
```

| 模块 | 功能 |
|------|------|
| **导航栏** | 固定顶部，显示标题 |
| **标签切换** | 最新/技术/AI/安全/趋势 |
| **搜索框** | 关键词搜索，实时过滤 |
| **信息流** | 文章卡片列表，支持滚动加载 |
| **侧边栏** | 分类统计 + 热门关键词 |
| **悬浮按钮** | 右下角刷新按钮 |

### 核心技术栈

| 层级 | 技术 |
|------|------|
| **运行时** | Node.js 22+ |
| **语言** | TypeScript |
| **Web 框架** | Hono |
| **RSS 解析** | rss-parser |
| **MCP SDK** | @modelcontextprotocol/sdk |
| **前端** | 原生 HTML/CSS/JS |
| **HTTP 服务** | @hono/node-server |

### 数据流示例

```
1. 用户访问 http://localhost:3000
   └─> Hono 返回 index.html

2. 前端 JS 调用 /api/articles?limit=30
   └─> RSS Client 并行抓取 92 个 Feed
   └─> 解析 XML → 提取文章
   └─> 排序返回 JSON

3. 用户搜索 "AI"
   └─> 调用 /api/search?q=AI
   └─> 内存过滤匹配文章
   └─> 返回结果

4. AI 助手调用 MCP tool: search_articles
   └─> MCP Server 接收 JSON-RPC
   └─> 调用 RSS Client
   └─> 返回结构化结果
```

## 快速开始

### 前置要求

- Node.js 18+

### 安装

```bash
# 安装所有依赖
cd packages/mcp-server && npm install
cd ../api && npm install
```

### 构建

```bash
# 构建 MCP Server
cd packages/mcp-server && npm run build

# 构建 API Gateway
cd packages/api && npm run build

# 复制 Web UI 到 dist
cp packages/api/src/index.html packages/api/dist/
```

### 运行

```bash
# 启动 API Gateway (包含 Web 界面)
cd packages/api && npm start

# 启动 MCP Server (用于 AI 集成)
cd packages/mcp-server && npm start
```

### 访问

- **Web 界面**: http://localhost:3000
- **API 端点**: http://localhost:3000/api

## 功能列表

### Web 界面

- 信息流浏览 (类似微博)
- 分类筛选 (技术/AI/安全)
- 关键词搜索
- 热门趋势展示
- 实时刷新

### API 端点

| 方法 | 端点 | 描述 |
|------|------|------|
| GET | `/` | Web 界面 |
| GET | `/api/health` | 健康检查 |
| GET | `/api/status` | RSS 连接状态 |
| GET | `/api/feeds` | 获取订阅源列表 |
| GET | `/api/feeds/:id` | 获取指定订阅源文章 |
| POST | `/api/feeds/refresh` | 刷新订阅源 |
| GET | `/api/articles` | 获取文章列表 |
| GET | `/api/articles/:id` | 获取单篇文章 |
| POST | `/api/articles/:id/export` | 导出为 Markdown |
| POST | `/api/articles/:id/summarize` | 文章摘要 |
| GET | `/api/search` | 全文搜索 |
| GET | `/api/categories` | 获取分类 |
| GET | `/api/trends` | 趋势分析 |

### MCP Server 工具

| 工具 | 描述 |
|------|------|
| `search_articles` | 搜索文章 |
| `get_article` | 获取单篇文章 |
| `get_feeds` | 获取订阅源列表 |
| `get_recent_articles` | 获取最近文章 |
| `get_trends` | 趋势分析 |
| `summarize_article` | 文章摘要 |
| `get_articles_by_date` | 日期范围查询 |
| `refresh_feeds` | 刷新订阅 |
| `get_categories` | 获取分类 |

## 订阅源 (92 个)

### 技术博客

Simon Willison, Jeff Geerling, Dan Abramov, Mitchell Hashimoto, Matklad, Gwern, Paul Graham 等 85+ 个技术博客

### AI

Gary Marcus, Dwarkesh Patel, Gwern 等 AI 相关博客

### 安全

Krebs on Security, Troy Hunt, lcamtuf 等安全博客

## 项目结构

```
RSS/
├── feeds.opml             # 订阅源 OPML (可用于其他 RSS 阅读器)
├── packages/
│   ├── mcp-server/       # MCP Server
│   │   └── src/
│   │       ├── index.ts
│   │       └── client/rss.ts
│   │
│   └── api/              # API Gateway + Web UI
│       ├── src/
│       │   ├── index.ts
│       │   ├── index.html
│       │   ├── routes/
│       │   └── services/
│       └── dist/
│
└── README.md
```

## 使用示例

### Web 界面

直接在浏览器打开 http://localhost:3000

### cURL

```bash
# 健康检查
curl http://localhost:3000/api/health

# 搜索文章
curl "http://localhost:3000/api/search?q=AI&limit=10"

# 获取最近文章
curl "http://localhost:3000/api/articles?limit=20"

# 趋势分析
curl "http://localhost:3000/api/trends?days=7&limit=10"

# 导出文章为 Markdown
curl -X POST -H "Content-Type: application/json" \
  -d '{"format": "markdown", "include_metadata": true}' \
  http://localhost:3000/api/articles/{article-id}/export

# 文章摘要
curl -X POST -H "Content-Type: application/json" \
  -d '{"max_length": 200}' \
  http://localhost:3000/api/articles/{article-id}/summarize
```

### MCP Server (MiniMax Code Plan)

```json
{
  "mcpServers": {
    "rss-ai": {
      "command": "node",
      "args": ["/path/to/packages/mcp-server/dist/index.js"]
    }
  }
}
```

## 开发

```bash
# 开发模式 (热重载)
cd packages/mcp-server && npm run dev
cd packages/api && npm run dev
```

## 未来规划 (To-Do List)

### 短期计划 (1-2 周)

| 优先级 | 功能 | 描述 |
|--------|------|------|
| P0 | **订阅源管理** | Web 界面增删改订阅源，持久化到本地 JSON |
| P0 | **文章收藏** | 收藏文章到本地，支持标记已读/未读 |
| P1 | **OPML 导入导出** | 支持导入导出 OPML 文件 |
| P1 | **分页加载** | 无限滚动 + 分页，优化大数据量 |

### 中期计划 (1 个月)

| 优先级 | 功能 | 描述 |
|--------|------|------|
| P1 | **FreshRSS 集成** | 可选对接本地 FreshRSS Docker 实例 |
| P1 | **AI 摘要生成** | 调用 OpenAI/MiniMax API 生成智能摘要 |
| P2 | **中文分词** | 使用结巴分词提升中文关键词提取 |
| P2 | **推送通知** | 新文章通过 Webhook/Server酱推送 |

### 长期计划 (2-3 个月)

| 优先级 | 功能 | 描述 |
|--------|------|------|
| P2 | **向量搜索** | 使用 embeddings 实现语义搜索 |
| P2 | **用户认证** | 添加用户系统，支持多用户 |
| P3 | **PWA 支持** | 离线阅读，添加到主屏幕 |
| P3 | **移动端 App** | React Native / Tauri 打包 |

### 架构演进

```
当前架构 (MVP)
┌─────────────┐
│  RSS Parser │ ──► 内存存储
└─────────────┘

v1.0 (短期)
┌─────────────┐     ┌─────────────┐
│  RSS Parser │ ──► │  Local JSON  │
└─────────────┘     │  (持久化)    │
                    └─────────────┘

v2.0 (中期)
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│  RSS Parser │ ──► │ PostgreSQL   │ ◄── │ FreshRSS   │
│  (独立抓取)  │     │  (存储+搜索) │     │  (可选)     │
└─────────────┘     └─────────────┘     └─────────────┘

v3.0 (长期)
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│  RSS Parser │ ──► │ PostgreSQL   │ ◄── │ FreshRSS   │
│             │     │ + pgvector   │     │             │
└─────────────┘     └─────────────┘     └─────────────┘
       │                   │
       └───────────────────┘
              ▼
       ┌─────────────┐
       │  AI Service │
       │ (摘要/embedding)
       └─────────────┘
```

## License

MIT
