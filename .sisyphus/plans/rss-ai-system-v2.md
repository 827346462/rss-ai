# RSS AI 信息系统 - 开发方案 (v2.0)

## 核心确认

| 确认项 | 决策 |
|--------|------|
| FreshRSS 状态 | 全新部署 Docker 本地 |
| API 认证方式 | Token 认证 |
| 包管理器 | npm |
| AI 模型 | MiniMax Code Plan |
| 开发策略 | 本地开发测试 → 部署后续 |
| 初始订阅源 | 92个技术博客 (OPML) |

---

## TL;DR

构建个人专属的 AI 信息获取与持久化存储系统，以 FreshRSS + PostgreSQL 为核心，通过 MCP Server 为 MiniMax Code Plan 写作工具提供高质量背景上下文。目标：解决内置搜索质量不足的问题，建立可编程的 AI 信源数据库。

**核心交付物**:
- FreshRSS + PostgreSQL Docker 部署
- MCP Server (TypeScript + npm) - AI 与 FreshRSS API 的桥梁
- API Gateway - RESTful 查询接口
- 与 MiniMax Code Plan 的集成

**估算工作量**: 2-3周
**并行执行**: 是

---

## 系统架构

```
┌─────────────────────────────────────────────────────────────────┐
│                         数据消费层                               │
├─────────────────────────────────────────────────────────────────┤
│  Obsidian + MiniMax Code Plan    │    Agent Skill                │
│  (写作环境)                     │    (AI 上下文检索)             │
└───────────┬───────────────────────────────┬─────────────────────┘
            │                               │
            │ 1. MCP 协议                    │ 2. HTTP API
            │                               │
            ▼                               ▼
┌─────────────────────────────────────────────────────────────────┐
│                     MCP Server (TypeScript)                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐   │
│  │ 资源层        │  │ 工具层        │  │ 提示模板              │   │
│  │ • feeds      │  │ • search     │  │ • 背景摘要            │   │
│  │ • articles   │  │ • summarize  │  │ • 趋势分析            │   │
│  │ • categories │  │ • compare    │  │ • 来源评估            │   │
│  └──────────────┘  └──────────────┘  └──────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
            │
            │ FreshRSS API / SQL 查询
            ▼
┌─────────────────────────────────────────────────────────────────┐
│                     API Gateway (TypeScript)                    │
│  • RESTful 查询接口                                             │
│  • 全文搜索 (PostgreSQL FTS)                                   │
│  • 过滤/排序/分页                                               │
└───────────┬─────────────────────────────────────────────────────┘
            │
            │ FreshRSS API 调用
            ▼
┌─────────────────────────────────────────────────────────────────┐
│                     PostgreSQL (FreshRSS DB)                    │
│  ┌─────────────────┐  ┌─────────────────┐  ┌───────────────┐   │
│  │ frss_entry      │  │ frss_feed       │  │ frss_tag      │   │
│  │ (文章数据)      │  │ (订阅源)        │  │ (标签)        │   │
│  └─────────────────┘  └─────────────────┘  └───────────────┘   │
│  ┌─────────────────┐  ┌─────────────────┐  ┌───────────────┐   │
│  │ ai_summary      │  │ ai_embedding    │  │ reading_list  │   │
│  │ (AI 摘要)       │  │ (向量索引)      │  │ (阅读清单)    │   │
│  └─────────────────┘  └─────────────────┘  └───────────────┘   │
└─────────────────────────────────────────────────────────────────┘
            ▲
            │ RSS 聚合
┌───────────┴─────────────────────────────────────────────────────┐
│                     FreshRSS (PHP)                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐      │
│  │ThreePanes│  │TitleFilter│ │ContentFilter│ │FeedStyle │     │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘      │
└─────────────────────────────────────────────────────────────────┘
            ▲
            │ RSS 抓取
┌───────────┴─────────────────────────────────────────────────────┐
│                      RSS 数据源 (92个技术博客)                  │
│  simonwillison.net, paulgraham.com, gwern.net, etc.           │
└─────────────────────────────────────────────────────────────────┘
```

---

## 工作流程

### 阶段 1: 本地开发环境搭建 (Day 1-3)

**目标**: 搭建可运行的 FreshRSS 环境，导入 OPML 订阅源

#### 任务 1.1: Docker Compose 本地部署
**依赖**: 无
**并行**: 任务 1.2

```yaml
# docker-compose.yml
version: '3.8'
services:
  freshrss:
    image: freshrss/freshrss:alpine
    container_name: freshrss
    ports:
      - "8080:80"
    volumes:
      - freshrss_data:/var/www/FreshRSS/data
      - freshrss_extensions:/var/www/FreshRSS/extensions
    environment:
      - CRON_MIN=*/30
      - FRESHRSS_ENV=development
      - FRESHRSS_DB_TYPE=pgsql
      - FRESHRSS_DB_HOST=postgres
      - FRESHRSS_DB_NAME=freshrss
      - FRESHRSS_DB_USER=freshrss
      - FRESHRSS_DB_PASSWORD=freshrss_password
      - FRESHRSS_BASE_URL=http://localhost:8080
    depends_on:
      - postgres
    restart: unless-stopped
    
  postgres:
    image: postgres:16-alpine
    container_name: freshrss-db
    volumes:
      - postgres_data:/var/lib/postgresql/data
    environment:
      - POSTGRES_DB=freshrss
      - POSTGRES_USER=freshrss
      - POSTGRES_PASSWORD=freshrss_password
    ports:
      - "5432:5432"
    restart: unless-stopped

volumes:
  freshrss_data:
  postgres_data:
```

**验收标准**:
- [ ] `docker-compose up -d` 成功启动
- [ ] 访问 `http://localhost:8080` 显示 FreshRSS 安装界面
- [ ] PostgreSQL 连接成功

#### 任务 1.2: FreshRSS 初始化配置
**依赖**: 任务 1.1

**步骤**:
1. 完成 FreshRSS Web 安装向导
2. 创建管理员账号
3. 启用 API 访问
4. 生成 API Token

**配置检查清单**:
- [ ] 安装完成，可登录管理后台
- [ ] API 已启用 (设置 → API)
- [ ] API Token 已生成并记录
- [ ] 订阅源导入功能可用

#### 任务 1.3: RSS 订阅源配置
**依赖**: 任务 1.2

**OPML 文件**: 已提供 92 个技术博客订阅源

**导入步骤**:
1. 将 OPML 保存为 `feeds.opml`
2. 在 FreshRSS 后台导入: 订阅源 → 导入 OPML

**验收标准**:
- [ ] 92 个订阅源全部导入成功
- [ ] 可以手动触发抓取测试
- [ ] 文章开始同步

#### 任务 1.4: 数据库 Schema 扩展
**依赖**: 任务 1.1

```sql
-- 扩展表：AI 摘要 (如后续需要)
CREATE TABLE frss_ai_summary (
    id_entry BIGINT PRIMARY KEY REFERENCES frss_entry(id),
    summary_zh TEXT,
    summary_en TEXT,
    keywords JSONB,
    ai_tags TEXT[],
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- 扩展表：阅读清单
CREATE TABLE frss_reading_list (
    id SERIAL PRIMARY KEY,
    id_entry BIGINT REFERENCES frss_entry(id),
    status VARCHAR(20) DEFAULT 'unread',
    priority INTEGER DEFAULT 0,
    notes TEXT,
    obsidian_note_path TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- 全文搜索索引
CREATE INDEX idx_entry_content_fts ON frss_entry 
USING gin(to_tsvector('chinese', title || ' ' || content));
```

**验收标准**:
- [ ] 扩展表创建成功
- [ ] 全文搜索索引建立
- [ ] 数据库初始化脚本可重复执行

---

### 阶段 2: MCP Server 开发 (Day 4-8)

**目标**: 构建 MiniMax Code Plan 与 FreshRSS API 的桥梁

#### 任务 2.1: 项目骨架搭建
**依赖**: 任务 1.2 (需要 API Token)
**并行**: 任务 2.2

```bash
# 创建项目
mkdir -p packages/mcp-server
cd packages/mcp-server
npm init -y
npm install typescript @modelcontextprotocol/sdk node-fetch dotenv zod

# 目录结构
src/
├── index.ts           # 入口
├── server.ts          # MCP Server 主类
├── client/
│   └── freshrss.ts    # FreshRSS API 客户端
├── resources/
│   ├── feeds.ts       # 订阅源资源
│   ├── articles.ts    # 文章资源
│   └── categories.ts  # 分类资源
├── tools/
│   ├── search.ts      # 搜索工具
│   ├── summarize.ts   # 摘要工具
│   ├── trends.ts      # 趋势工具
│   └── export.ts      # 导出工具
└── prompts/
    └── templates.ts   # 提示模板
```

**验收标准**:
- [x] 项目可编译 `npm run build`
- [x] TypeScript 类型检查通过

#### 任务 2.2: FreshRSS API 客户端
**依赖**: 任务 2.1
**状态**: ✅ 已完成

```typescript
// src/client/freshrss.ts
import fetch from 'node-fetch';

interface FreshRSSConfig {
  baseUrl: string;
  apiToken: string;
}

interface Feed {
  id: number;
  title: string;
  url: string;
  category: number;
  // ...
}

interface Article {
  id: number;
  title: string;
  content: string;
  link: string;
  published: number;
  feedId: number;
}

export class FreshRSSClient {
  private baseUrl: string;
  private apiToken: string;

  constructor(config: FreshRSSConfig) {
    this.baseUrl = config.baseUrl;
    this.apiToken = config.apiToken;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}/api/${endpoint}&api_token=${this.apiToken}`;
    const response = await fetch(url, options);
    
    if (!response.ok) {
      throw new Error(`FreshRSS API error: ${response.status}`);
    }
    
    return response.json();
  }

  // 获取所有订阅源
  async getFeeds(): Promise<Feed[]> {
    return this.request<Feed[]>('feeds.json');
  }

  // 获取指定订阅源的文章
  async getArticles(feedId: number, options: {
    limit?: number;
    since?: number;
  } = {}): Promise<Article[]> {
    const params = new URLSearchParams({
      n: String(options.limit || 20),
      ...(options.since && { since: String(options.since) }),
    });
    return this.request<Article[]>(`feeds/${feedId}/items.json?${params}`);
  }

  // 获取所有未读文章
  async getUnreadArticles(options: {
    limit?: number;
    search?: string;
  } = {}): Promise<Article[]> {
    const params = new URLSearchParams({
      n: String(options.limit || 20),
      ...(options.search && { search: options.search }),
    });
    return this.request<Article[]>(`articles.json?${params}&output=unread`);
  }

  // 标记文章为已读
  async markAsRead(articleIds: number[]): Promise<void> {
    await this.request('articles.json', {
      method: 'POST',
      body: JSON.stringify({
        a: 'read',
        ids: articleIds,
      }),
    });
  }
}
```

**验收标准**:
- [ ] 客户端可成功调用 FreshRSS API
- [ ] 获取订阅源列表正确
- [ ] 获取文章列表正确

#### 任务 2.3: MCP 资源层实现
**依赖**: 任务 2.2

实现 MCP 资源：

```typescript
// src/resources/feeds.ts
import { RSSResource } from '../types';

export const feedsResource: RSSResource = {
  uri: 'rss://feeds',
  name: 'All RSS Feeds',
  mimeType: 'application/json',
  description: 'List of all subscribed RSS feeds with metadata',
  
  async handler(client: FreshRSSClient) {
    const feeds = await client.getFeeds();
    return {
      feeds: feeds.map(f => ({
        id: f.id,
        title: f.title,
        url: f.url,
        category: f.category,
      })),
    };
  },
};

// src/resources/articles.ts
export const articlesResource: RSSResource = {
  uri: 'rss://articles',
  name: 'Articles',
  mimeType: 'application/json',
  description: 'Articles from specific feeds or time range',
  
  async handler(client: FreshRSSClient, params: {
    feed_id?: number;
    date_from?: string;
    date_to?: number;
    limit?: number;
  }) {
    const articles = params.feed_id
      ? await client.getArticles(params.feed_id, { limit: params.limit })
      : await client.getUnreadArticles({ limit: params.limit });
    
    return { articles };
  },
};
```

**验收标准**:
- [ ] 资源 URI 解析正确
- [ ] 返回数据符合 MCP 规范
- [ ] 支持分页和过滤

#### 任务 2.4: MCP 工具层实现
**依赖**: 任务 2.3

核心工具：

```typescript
// src/tools/search.ts
export const searchTool = {
  name: 'search_articles',
  description: 'Search articles by keywords, date, or category',
  inputSchema: {
    type: 'object',
    properties: {
      query: { type: 'string', description: 'Search query' },
      feed_id: { type: 'number', description: 'Filter by feed ID' },
      date_from: { type: 'string', format: 'date' },
      date_to: { type: 'string', format: 'date' },
      limit: { type: 'number', default: 10, maximum: 100 },
    },
    required: ['query'],
  },
  
  async handler(client: FreshRSSClient, args: SearchArgs) {
    const articles = await client.getUnreadArticles({
      search: args.query,
      limit: args.limit,
    });
    
    return {
      total: articles.length,
      results: articles.map(a => ({
        id: a.id,
        title: a.title,
        summary: a.content.substring(0, 200),
        link: a.link,
        published: new Date(a.published * 1000).toISOString(),
        feedId: a.feedId,
      })),
    };
  },
};

// src/tools/summarize.ts
export const summarizeTool = {
  name: 'summarize_articles',
  description: 'Generate summary for articles (via MiniMax API)',
  inputSchema: {
    type: 'object',
    properties: {
      article_ids: { type: 'array', items: { type: 'number' } },
      max_length: { type: 'number', default: 200 },
    },
    required: ['article_ids'],
  },
  
  async handler(client: FreshRSSClient, args: SummarizeArgs) {
    // 获取文章内容
    const articles = await Promise.all(
      args.article_ids.map(id => client.getArticle(id))
    );
    
    // 调用 MiniMax API 生成摘要
    const summaries = await generateMiniMaxSummary(
      articles,
      args.max_length
    );
    
    return { summaries };
  },
};

// src/tools/trends.ts
export const trendsTool = {
  name: 'get_trends',
  description: 'Get trending topics from recent articles',
  inputSchema: {
    type: 'object',
    properties: {
      days: { type: 'number', default: 7 },
      limit: { type: 'number', default: 10 },
    },
  },
  
  async handler(client: FreshRSSClient, args: TrendsArgs) {
    // 获取最近 N 天的文章
    const since = Date.now() - (args.days * 24 * 60 * 60 * 1000);
    const articles = await client.getUnreadArticles({ limit: 100 });
    const recentArticles = articles.filter(a => a.published * 1000 > since);
    
    // 提取关键词（简化版）
    const keywords = extractKeywords(recentArticles);
    
    return { keywords, article_count: recentArticles.length };
  },
};
```

**验收标准**:
- [ ] 所有工具可注册和调用
- [ ] 返回结构化数据
- [ ] 错误处理完善

#### 任务 2.5: MiniMax Code Plan 集成测试
**依赖**: 任务 2.4

```json
// ~/.minimax/codeplan/config.json 或项目配置
{
  "mcpServers": {
    "rss-ai": {
      "command": "node",
      "args": ["/path/to/packages/mcp-server/dist/index.js"],
      "env": {
        "FRESHRSS_URL": "http://localhost:8080",
        "FRESHRSS_TOKEN": "your-api-token"
      }
    }
  }
}
```

**验收标准**:
- [ ] MiniMax Code Plan 可发现 MCP Server
- [ ] 工具调用成功
- [ ] 返回正确结果

---

### 阶段 3: API Gateway 开发 (Day 9-11)

**目标**: 提供 RESTful 查询接口

#### 任务 3.1: 项目骨架搭建
**依赖**: 任务 1.4
**状态**: ✅ 已完成

#### 任务 3.2: 全文搜索 API
**依赖**: 任务 3.1
**状态**: ✅ 已完成

#### 任务 3.3: 文章管理 API
**依赖**: 任务 3.1
**状态**: ✅ 已完成

```bash
# 创建项目
mkdir -p packages/api
cd packages/api
npm init -y
npm install hono @hono/node-server @hono/zod-validator zod node-fetch dotenv

# 目录结构
src/
├── index.ts           # 入口
├── routes/
│   ├── articles.ts    # 文章路由
│   ├── feeds.ts       # 订阅源路由
│   └── search.ts      # 搜索路由
├── middleware/
│   └── auth.ts        # 认证中间件
├── services/
│   └── freshrss.ts    # FreshRSS API 客户端
└── utils/
    └── search.ts      # 搜索工具
```

#### 任务 3.2: 全文搜索 API
**依赖**: 任务 3.1

```typescript
// GET /api/v1/search?q=AI&feed=1&from=2024-01-01&to=2024-01-31&page=1

app.get('/api/v1/search', async (c) => {
  const query = c.req.query('q');
  const feedId = c.req.query('feed');
  const page = parseInt(c.req.query('page') || '1');
  const limit = 20;

  const articles = await freshrssClient.getUnreadArticles({
    search: query,
    limit: limit,
  });

  return c.json({
    total: articles.length,
    page,
    per_page: limit,
    results: articles.map(a => ({
      id: a.id,
      title: a.title,
      summary: a.content.substring(0, 200),
      link: a.link,
      published: new Date(a.published * 1000).toISOString(),
    })),
  });
});
```

#### 任务 3.3: 文章管理 API
**依赖**: 任务 3.1

```typescript
// GET /api/v1/articles/:id
// GET /api/v1/articles?status=unread&feed=1&page=1
// POST /api/v1/articles/:id/read
// POST /api/v1/articles/:id/bookmark
// POST /api/v1/articles/:id/export

app.post('/api/v1/articles/:id/export', async (c) => {
  const id = c.req.param('id');
  const { format = 'markdown', include_metadata = true } = await c.req.json().catch(() => ({}));

  const article = await freshrssClient.getArticle(parseInt(id));
  
  if (format === 'markdown') {
    const md = convertToMarkdown(article, include_metadata);
    return c.text(md);
  }
  
  return c.json(article);
});
```

#### 任务 3.4: Obsidian 导出功能
**依赖**: 任务 3.3

```typescript
// Obsidian 格式导出
function convertToMarkdown(article: Article, includeMetadata: boolean): string {
  let md = '';
  
  if (includeMetadata) {
    md += `---\n`;
    md += `title: "${article.title}"\n`;
    md += `date: ${new Date(article.published * 1000).toISOString()}\n`;
    md += `source: ${article.link}\n`;
    md += `feed_id: ${article.feedId}\n`;
    md += `---\n\n`;
  }
  
  md += `# ${article.title}\n\n`;
  md += article.content;
  
  return md;
}
```

---

### 阶段 4: 端到端测试 (Day 12-14)

#### 任务 4.1: 完整工作流测试
**依赖**: 任务 2.5, 任务 3.4
**状态**: ⏳ 需要 Docker 环境

**测试用例**:
1. FreshRSS 抓取文章 → MCP Server 搜索 → MiniMax Code Plan 使用
2. MiniMax Code Plan 写作时调用 MCP 获取背景信息
3. 导出文章到 Obsidian 格式
4. API Gateway 全文搜索功能

#### 任务 4.2: 性能测试
**依赖**: 任务 4.1
**状态**: ⏳ 需要 Docker 环境

- API 响应时间 < 500ms
- MCP 工具调用 < 1s
- FreshRSS 抓取正常

#### 任务 4.3: 问题修复和优化
**依赖**: 任务 4.2
**状态**: ⏳ 需要 Docker 环境

---

## ✅ 已完成开发任务

### 阶段 2: MCP Server (已完成)
- [x] 项目骨架搭建
- [x] FreshRSS API 客户端
- [x] 资源层实现
- [x] 工具层实现

### 阶段 3: API Gateway (已完成)
- [x] 项目骨架搭建
- [x] 全文搜索 API
- [x] 文章管理 API
- [x] Obsidian 导出功能

### 阶段 4: 测试 (等待 Docker)
- [ ] 完整工作流测试
- [ ] 性能测试
- [ ] 问题修复和优化

---

## 技术选型说明

### API 调用策略
- **优先 FreshRSS API**: 通过 REST API 获取数据，保持与 FreshRSS 解耦
- **Token 认证**: 用户设置中生成的 API Token

### 后端技术
- **TypeScript**: 类型安全
- **npm**: 包管理器
- **Hono**: 轻量级 Web 框架

### MCP
- **@modelcontextprotocol/sdk**: 官方 SDK
- **stdio transport**: 与 MiniMax Code Plan 通信

---

## 目录结构

```
/Users/a/cc_work/RSS/
├── docker-compose.yml              # Docker 编排
├── .env                            # 环境变量
├── Makefile                        # 常用命令
│
├── feeds.opml                      # 订阅源导入文件
│
├── packages/
│   ├── mcp-server/                # MCP Server
│   │   ├── src/
│   │   │   ├── index.ts
│   │   │   ├── server.ts
│   │   │   ├── client/
│   │   │   ├── resources/
│   │   │   ├── tools/
│   │   │   └── prompts/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── Dockerfile
│   │
│   └── api/                       # API Gateway
│       ├── src/
│       │   ├── index.ts
│       │   ├── routes/
│       │   ├── middleware/
│       │   └── services/
│       ├── package.json
│       └── tsconfig.json
│
└── scripts/
    ├── setup.sh                   # 环境初始化
    ├── test-mcp.sh                # MCP 测试
    └── test-api.sh                # API 测试
```

---

## 环境变量配置

```bash
# .env
# FreshRSS
FRESHRSS_URL=http://localhost:8080
FRESHRSS_USERNAME=admin
FRESHRSS_PASSWORD=your-password
FRESHRSS_TOKEN=your-api-token

# Database
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_DB=freshrss
POSTGRES_USER=freshrss
POSTGRES_PASSWORD=freshrss_password

# API Gateway
API_PORT=3000
API_JWT_SECRET=your-secret-key
```

---

## 成功标准

### 功能验证
- [ ] FreshRSS Docker 部署成功
- [ ] 92 个订阅源导入成功
- [ ] MCP Server 可响应 MiniMax Code Plan
- [ ] API Gateway 查询正常
- [ ] Obsidian 导出格式正确

### 性能指标
- [ ] API 响应时间 < 500ms
- [ ] MCP 工具调用 < 1s
- [ ] FreshRSS 抓取正常

---

## 风险评估

| 风险 | 概率 | 影响 | 缓解措施 |
|------|------|------|----------|
| FreshRSS API 变更 | 低 | 中 | 预留适配层 |
| MiniMax Code Plan MCP 兼容性 | 中 | 高 | 先测试，文档记录 |
| PostgreSQL 性能 | 中 | 中 | 提前规划索引 |

---

**计划版本**: 2.0
**更新日期**: 2024
**确认**: Token 认证, npm, MiniMax Code Plan, OPML 订阅源
