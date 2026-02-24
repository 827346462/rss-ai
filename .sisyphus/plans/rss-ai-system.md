# RSS AI 信息系统 - 开发方案

## TL;DR

构建个人专属的 AI 信息获取与持久化存储系统，以 FreshRSS + PostgreSQL 为核心，通过 MCP Server 为 AI 写作工具提供高质量背景上下文。目标：解决 Claude Code 内置搜索质量不足的问题，建立可编程的 AI 信源数据库。

**核心交付物**:
- FreshRSS + PostgreSQL 部署架构
- MCP Server (TypeScript) - AI 与数据库的桥梁
- 扩展增强包（标签/分类/摘要扩展）
- API Gateway - RESTful 查询接口
- 与 Obsidian + Claudian 的集成工作流

**估算工作量**: 中等（Medium）- 2-3周
**并行执行**: 是 - 可拆分为 3 个并行工作流

---

## 上下文

### 原始需求
用户使用 Obsidian + Claudian 构建 AI 写作工具时，发现 Claude Code 内置网络搜索结果质量不足，无法产出高质量草稿。

**核心洞察**: 通用搜索引擎提供的信息噪音大、质量不稳定。需要构建**经过人工筛选**的、**聚焦 AI 领域**的**可编程信源数据库**。

### 已有基础
1. **FreshRSS 实例**: 运行中，PostgreSQL 后端
2. **4 个自定义扩展**: ThreePanesView, TitleFilter, ContentFilter, FeedStyle
3. **RSS 数据源**: 
   - 今天看啥（微信公众号）
   - Morerss（独立博客）
   - Rsshub（自定义路由）
   - Rssbox（翻译服务）

### 技术决策记录
| 决策 | 选择 | 理由 |
|------|------|------|
| RSS 平台 | FreshRSS | PostgreSQL 支持、Google Reader API、扩展系统 |
| 数据库 | PostgreSQL | 全文搜索、JSON 支持、扩展性强 |
| AI 集成 | MCP Server | Claude Code 原生支持、类型安全、可复用 |
| 开发语言 | TypeScript | 类型安全、Node 生态、AI 工具链成熟 |

---

## 系统架构

```
┌─────────────────────────────────────────────────────────────────┐
│                         数据消费层                               │
├─────────────────────────────────────────────────────────────────┤
│  Obsidian + Claudian    │    Claude Code Agent Skill            │
│  (写作环境)             │    (AI 上下文检索)                     │
└───────────┬───────────────────────────────┬─────────────────────┘
            │                               │
            │ 1. MCP 协议                    │ 2. MCP 协议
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
            │ SQL 查询 / API 调用
            ▼
┌─────────────────────────────────────────────────────────────────┐
│                     API Gateway (TypeScript)                    │
│  • RESTful 查询接口                                             │
│  • 全文搜索 (PostgreSQL FTS)                                    │
│  • 过滤/排序/分页                                               │
│  • 缓存层 (Redis)                                               │
└───────────┬─────────────────────────────────────────────────────┘
            │
            │ 直接 SQL 查询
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
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐        │
│  │ThreePanes│  │TitleFilter│  │ContentFilter│  │FeedStyle│       │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘        │
│  ┌──────────┐  ┌──────────┐                                     │
│  │AutoTag   │  │AISummary │  ← 新增扩展                         │
│  └──────────┘  └──────────┘                                     │
└─────────────────────────────────────────────────────────────────┘
            ▲
            │ RSS 抓取
┌───────────┴─────────────────────────────────────────────────────┐
│                      RSS 数据源层                                │
│  今天看啥    Morerss    Rsshub    Rssbox                         │
│  (微信)      (博客)     (自定义)   (翻译)                        │
└─────────────────────────────────────────────────────────────────┘
```

---

## 工作流程

### 阶段 1: 基础设施 (Week 1)

**目标**: 搭建可运行的基础环境

#### 任务 1.1: FreshRSS + PostgreSQL 容器化部署
**依赖**: 无
**并行**: 任务 1.2, 1.3

```yaml
# docker-compose.yml 规划
docker-compose:
  services:
    freshrss:
      image: freshrss/freshrss:alpine
      ports: ["8080:80"]
      volumes:
        - ./data:/var/www/FreshRSS/data
        - ./extensions:/var/www/FreshRSS/extensions
      environment:
        - CRON_MIN=*/20
    
    postgres:
      image: postgres:16-alpine
      volumes:
        - postgres_data:/var/lib/postgresql/data
        - ./init.sql:/docker-entrypoint-initdb.d/init.sql
      environment:
        - POSTGRES_DB=freshrss
        - POSTGRES_USER=freshrss
        - POSTGRES_PASSWORD=${DB_PASSWORD}
    
    redis:
      image: redis:7-alpine
      # API 缓存层
```

**验收标准**:
- [ ] `docker-compose up -d` 成功启动
- [ ] 访问 `http://localhost:8080` 显示 FreshRSS 安装界面
- [ ] PostgreSQL 连接成功，创建表结构
- [ ] Redis 缓存可用

**Agent 执行 QA**:
```
Scenario: FreshRSS 部署验证
  Tool: Bash
  Steps:
    1. docker-compose up -d
    2. sleep 10
    3. curl -s http://localhost:8080 | grep -q "FreshRSS"
    4. docker exec freshrss-db psql -U freshrss -c "\dt"
  Expected: 显示 FreshRSS 表列表
```

#### 任务 1.2: 数据库 Schema 扩展设计
**依赖**: 任务 1.1

在 FreshRSS 原生表基础上，增加 AI 功能所需表：

```sql
-- 扩展表：AI 摘要
CREATE TABLE frss_ai_summary (
    id_entry BIGINT PRIMARY KEY REFERENCES frss_entry(id),
    summary_zh TEXT,
    summary_en TEXT,
    keywords JSONB,
    ai_tags TEXT[],
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- 扩展表：向量嵌入 (为语义搜索准备)
CREATE TABLE frss_ai_embedding (
    id_entry BIGINT PRIMARY KEY REFERENCES frss_entry(id),
    embedding vector(1536),  -- 需要 pgvector 扩展
    model_version VARCHAR(50),
    created_at TIMESTAMP DEFAULT NOW()
);

-- 扩展表：阅读清单 (可导出到 Obsidian)
CREATE TABLE frss_reading_list (
    id SERIAL PRIMARY KEY,
    id_entry BIGINT REFERENCES frss_entry(id),
    status VARCHAR(20) DEFAULT 'unread',  -- unread, reading, read, archived
    priority INTEGER DEFAULT 0,
    notes TEXT,
    obsidian_note_path TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- 全文搜索索引
CREATE INDEX idx_entry_content_fts ON frss_entry 
USING gin(to_tsvector('chinese', content));
```

**验收标准**:
- [ ] 所有扩展表创建成功
- [ ] pgvector 扩展启用
- [ ] 全文搜索索引建立
- [ ] 数据库初始化脚本可重复执行

#### 任务 1.3: FreshRSS 扩展开发环境
**依赖**: 任务 1.1

设置扩展开发环境：

```
/extensions/
├── xExtension-AutoTag/           # 自动标签扩展
│   ├── extension.php
│   ├── metadata.json
│   └── static/
├── xExtension-AISummary/         # AI 摘要扩展
│   ├── extension.php
│   ├── metadata.json
│   ├── Controllers/
│   └── static/
└── xExtension-APIBridge/         # API 桥接扩展
    ├── extension.php
    ├── metadata.json
    └── Controllers/
```

**验收标准**:
- [ ] 扩展目录结构正确
- [ ] 扩展可在 FreshRSS 后台启用
- [ ] 扩展日志写入 /var/log/freshrss/

---

### 阶段 2: MCP Server 开发 (Week 1-2)

**目标**: 构建 AI 与数据库的桥梁

#### 任务 2.1: MCP Server 骨架搭建
**依赖**: 任务 1.2

```typescript
// packages/mcp-server/src/server.ts
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListResourcesRequestSchema,
  ListToolsRequestSchema,
  ReadResourceRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

class RSSMcpServer {
  private server: Server;
  private db: Pool;
  
  constructor() {
    this.server = new Server({
      name: 'rss-ai-server',
      version: '1.0.0',
    }, {
      capabilities: {
        resources: {},
        tools: {},
      },
    });
    
    this.setupHandlers();
  }
  
  private setupHandlers() {
    // 资源：feeds, articles, categories
    this.server.setRequestHandler(ListResourcesRequestSchema, this.listResources);
    this.server.setRequestHandler(ReadResourceRequestSchema, this.readResource);
    
    // 工具：search, summarize, compare
    this.server.setRequestHandler(ListToolsRequestSchema, this.listTools);
    this.server.setRequestHandler(CallToolRequestSchema, this.callTool);
  }
  
  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error('RSS MCP Server running on stdio');
  }
}
```

**验收标准**:
- [ ] MCP Server 可独立运行
- [ ] 连接到 Claude Code MCP 配置成功
- [ ] 基本的资源列表可用

**Agent 执行 QA**:
```
Scenario: MCP Server 启动验证
  Tool: Bash
  Steps:
    1. cd packages/mcp-server && npm install
    2. npm run build
    3. timeout 5s npm start 2>&1 | grep -q "RSS MCP Server running"
  Expected: 服务启动成功
```

#### 任务 2.2: 资源层实现
**依赖**: 任务 2.1

实现三类资源：

```typescript
// 1. 订阅源资源 (feeds)
{
  uri: 'rss://feeds',
  name: 'All RSS Feeds',
  mimeType: 'application/json',
  description: 'List of all subscribed RSS feeds with metadata'
}

// 2. 文章资源 (articles)
{
  uri: 'rss://articles?feed={id}&date_from={date}&date_to={date}',
  name: 'Articles',
  mimeType: 'application/json',
  description: 'Articles from specific feeds or time range'
}

// 3. 分类资源 (categories)
{
  uri: 'rss://categories',
  name: 'Categories',
  mimeType: 'application/json',
  description: 'AI-generated content categories'
}
```

**验收标准**:
- [ ] 资源 URI 解析正确
- [ ] 返回数据符合 MCP 规范
- [ ] 支持分页和过滤

#### 任务 2.3: 工具层实现
**依赖**: 任务 2.2

实现核心工具：

```typescript
// 工具 1: 搜索文章
{
  name: 'search_articles',
  description: 'Search articles by keywords, date, or category',
  inputSchema: {
    type: 'object',
    properties: {
      query: { type: 'string', description: 'Search query' },
      feed_id: { type: 'string', description: 'Filter by feed' },
      date_from: { type: 'string', format: 'date' },
      date_to: { type: 'string', format: 'date' },
      limit: { type: 'number', default: 10 }
    }
  }
}

// 工具 2: 生成摘要
{
  name: 'summarize_articles',
  description: 'Generate summary for articles by IDs',
  inputSchema: {
    type: 'object',
    properties: {
      article_ids: { type: 'array', items: { type: 'string' } },
      language: { type: 'string', enum: ['zh', 'en'], default: 'zh' },
      max_length: { type: 'number', default: 200 }
    }
  }
}

// 工具 3: 比较文章
{
  name: 'compare_articles',
  description: 'Compare multiple articles for similarities/differences',
  inputSchema: {
    type: 'object',
    properties: {
      article_ids: { type: 'array', items: { type: 'string' } },
      focus: { type: 'string', description: 'Comparison focus area' }
    }
  }
}

// 工具 4: 获取趋势
{
  name: 'get_trends',
  description: 'Get trending topics from recent articles',
  inputSchema: {
    type: 'object',
    properties: {
      days: { type: 'number', default: 7 },
      category: { type: 'string' }
    }
  }
}
```

**验收标准**:
- [ ] 所有工具可通过 Claude Code 调用
- [ ] 返回结构化数据
- [ ] 错误处理完善

**Agent 执行 QA**:
```
Scenario: MCP 工具调用验证
  Tool: Bash
  Steps:
    1. echo '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' | npm start
    2. echo '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"search_articles","arguments":{"query":"AI"}}}' | npm start
  Expected: 返回工具列表和搜索结果
```

#### 任务 2.4: 提示模板开发
**依赖**: 任务 2.3

创建预设提示模板：

```typescript
// 模板 1: 背景摘要生成
{
  name: 'generate-background-brief',
  description: 'Generate background brief for writing',
  arguments: [
    { name: 'topic', required: true, description: 'Topic to research' },
    { name: 'time_range', required: false, description: 'How far back to look' }
  ]
}

// 模板 2: 观点对比分析
{
  name: 'analyze-perspectives',
  description: 'Analyze different perspectives on a topic',
  arguments: [
    { name: 'topic', required: true },
    { name: 'sources', required: false, description: 'Specific sources to include' }
  ]
}

// 模板 3: 信源质量评估
{
  name: 'evaluate-source-quality',
  description: 'Evaluate the quality and bias of information sources',
  arguments: [
    { name: 'feed_id', required: true }
  ]
}
```

**验收标准**:
- [ ] 提示模板可在 Claude Code 中使用
- [ ] 模板参数验证正确
- [ ] 输出格式统一

---

### 阶段 3: API Gateway 开发 (Week 2)

**目标**: 提供 RESTful 查询接口

#### 任务 3.1: API 服务骨架
**依赖**: 任务 1.2

```typescript
// packages/api/src/index.ts
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { articlesRouter } from './routes/articles';
import { feedsRouter } from './routes/feeds';
import { searchRouter } from './routes/search';

const app = new Hono();

app.use('/*', cors());
app.use('/*', async (c, next) => {
  // 认证中间件
  const token = c.req.header('Authorization');
  if (!validateToken(token)) {
    return c.json({ error: 'Unauthorized' }, 401);
  }
  await next();
});

// 路由
app.route('/articles', articlesRouter);
app.route('/feeds', feedsRouter);
app.route('/search', searchRouter);

// 健康检查
app.get('/health', (c) => c.json({ status: 'ok' }));

export default app;
```

**验收标准**:
- [ ] API 服务可启动
- [ ] CORS 配置正确
- [ ] 认证中间件工作正常

#### 任务 3.2: 全文搜索 API
**依赖**: 任务 3.1

```typescript
// GET /search?q={query}&feed={feed_id}&from={date}&to={date}&page={page}
{
  "total": 156,
  "page": 1,
  "per_page": 20,
  "results": [
    {
      "id": "12345",
      "title": "...",
      "summary": "...",
      "feed": { "id": "...", "name": "..." },
      "published_at": "...",
      "relevance_score": 0.95
    }
  ]
}
```

**验收标准**:
- [ ] 中文全文搜索可用
- [ ] 结果按相关性排序
- [ ] 支持分页

#### 任务 3.3: 文章管理 API
**依赖**: 任务 3.1

```typescript
// GET /articles/{id}
// GET /articles?feed={feed_id}&status={status}&page={page}
// POST /articles/{id}/read
// POST /articles/{id}/bookmark
// POST /articles/{id}/note

// POST /articles/{id}/export
{
  "format": "markdown",  // or "obsidian"
  "include_summary": true,
  "include_metadata": true
}
```

**验收标准**:
- [ ] CRUD 操作完整
- [ ] 导出功能可用
- [ ] Obsidian 格式正确

---

### 阶段 4: FreshRSS 扩展增强 (Week 2-3)

#### 任务 4.1: AutoTag 扩展 - 自动标签
**依赖**: 任务 1.3

基于文章标题和内容自动打标签：

```php
// extensions/xExtension-AutoTag/extension.php
class AutoTagExtension extends Minz_Extension {
    public function init() {
        $this->registerHook('entry_before_insert', [$this, 'autoTag']);
    }
    
    public function autoTag($entry) {
        $title = $entry->title();
        $content = $entry->content();
        
        // 关键词匹配规则
        $tags = [];
        $rules = $this->getTagRules();
        
        foreach ($rules as $tag => $keywords) {
            foreach ($keywords as $keyword) {
                if (strpos($title, $keyword) !== false || 
                    strpos($content, $keyword) !== false) {
                    $tags[] = $tag;
                    break;
                }
            }
        }
        
        $entry->_tags($tags);
        return $entry;
    }
}
```

**验收标准**:
- [ ] 新文章自动打标签
- [ ] 标签规则可配置
- [ ] 不阻塞正常抓取

#### 任务 4.2: AISummary 扩展 - AI 摘要
**依赖**: 任务 4.1

```php
// 异步调用 AI 服务生成摘要
class AISummaryExtension extends Minz_Extension {
    public function init() {
        $this->registerHook('entry_inserted', [$this, 'generateSummary']);
    }
    
    public function generateSummary($entry) {
        // 发送到外部 AI 服务
        $summary = $this->callAIService($entry->content());
        
        // 存入扩展表
        $this->storeSummary($entry->id(), $summary);
        
        return $entry;
    }
}
```

**验收标准**:
- [ ] 摘要生成异步执行
- [ ] 支持中文和英文
- [ ] 摘要质量可接受

#### 任务 4.3: APIBridge 扩展 - API 桥接
**依赖**: 任务 3.3

为 API Gateway 提供直接数据库访问：

```php
// 提供内部 API 供 API Gateway 调用
class APIBridgeExtension extends Minz_Extension {
    public function init() {
        // 注册 API 路由
        Minz_Router::addRoute('/api/internal/search', 'apiController', 'search');
    }
}
```

**验收标准**:
- [ ] API Gateway 可读取扩展表数据
- [ ] 权限控制正确
- [ ] 响应性能 < 200ms

---

### 阶段 5: 集成与优化 (Week 3)

#### 任务 5.1: Claude Code 配置
**依赖**: 任务 2.4, 任务 3.3

```json
// ~/.claude-code/config.json
{
  "mcpServers": {
    "rss-ai": {
      "command": "node",
      "args": ["/path/to/rss-mcp-server/dist/index.js"],
      "env": {
        "DATABASE_URL": "postgresql://...",
        "API_KEY": "..."
      }
    }
  }
}
```

**验收标准**:
- [ ] Claude Code 可发现 MCP Server
- [ ] 工具调用成功
- [ ] 提示模板可用

#### 任务 5.2: Obsidian 集成
**依赖**: 任务 3.3

```
// Obsidian 插件或模板
1. 创建 Templater 模板，自动从 API 拉取文章
2. 生成 Markdown 笔记，包含元数据
3. 支持双向链接和标签同步
```

**验收标准**:
- [ ] 文章可一键导入 Obsidian
- [ ] 元数据完整保留
- [ ] 链接和标签正确

#### 任务 5.3: 工作流优化
**依赖**: 任务 5.1, 5.2

设计完整工作流：

```
工作流 1: 日常阅读
1. FreshRSS 抓取 → 自动标签/摘要
2. API Gateway 缓存
3. 用户浏览 → 标记重要文章
4. 晚上批量导出到 Obsidian

工作流 2: AI 写作
1. 在 Obsidian 写作时触发 Agent Skill
2. Agent 调用 MCP Server 搜索背景
3. 返回相关文章和摘要
4. AI 生成草稿
5. 引用信源自动添加到脚注
```

**验收标准**:
- [ ] 工作流文档化
- [ ] 每一步可验证
- [ ] 端到端测试通过

---

## 部署架构

### 本地开发环境

```yaml
# docker-compose.dev.yml
version: '3.8'
services:
  freshrss:
    image: freshrss/freshrss:alpine
    volumes:
      - ./freshrss/data:/var/www/FreshRSS/data
      - ./freshrss/extensions:/var/www/FreshRSS/extensions
    ports:
      - "8080:80"
    environment:
      - CRON_MIN=*/20
      
  postgres:
    image: pgvector/pgvector:pg16
    volumes:
      - postgres_dev:/var/lib/postgresql/data
      - ./init.sql:/docker-entrypoint-initdb.d/init.sql
    environment:
      - POSTGRES_DB=freshrss
      - POSTGRES_USER=freshrss
      - POSTGRES_PASSWORD=dev_password
    ports:
      - "5432:5432"
      
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
      
  api-gateway:
    build: ./packages/api
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=postgresql://freshrss:dev_password@postgres:5432/freshrss
      - REDIS_URL=redis://redis:6379
    depends_on:
      - postgres
      - redis

volumes:
  postgres_dev:
```

### 生产环境

```yaml
# docker-compose.prod.yml
version: '3.8'
services:
  freshrss:
    image: freshrss/freshrss:alpine
    volumes:
      - freshrss_data:/var/www/FreshRSS/data
      - freshrss_extensions:/var/www/FreshRSS/extensions
    environment:
      - CRON_MIN=*/20
    networks:
      - rss-network
      
  postgres:
    image: pgvector/pgvector:pg16
    volumes:
      - postgres_data:/var/lib/postgresql/data
    environment:
      - POSTGRES_DB=freshrss
      - POSTGRES_USER=${DB_USER}
      - POSTGRES_PASSWORD=${DB_PASSWORD}
    networks:
      - rss-network
    
  api-gateway:
    build: ./packages/api
    environment:
      - DATABASE_URL=${DATABASE_URL}
      - REDIS_URL=${REDIS_URL}
      - JWT_SECRET=${JWT_SECRET}
    networks:
      - rss-network
    
  redis:
    image: redis:7-alpine
    volumes:
      - redis_data:/data
    networks:
      - rss-network

volumes:
  freshrss_data:
  freshrss_extensions:
  postgres_data:
  redis_data:

networks:
  rss-network:
    driver: bridge
```

---

## 技术选型说明

### 数据库
- **PostgreSQL 16**: 全文搜索、JSONB 支持、pgvector 扩展
- **pgvector**: 向量相似度搜索（用于语义检索）

### 后端技术
- **TypeScript**: 类型安全、现代语法
- **Hono**: 轻量级 Web 框架，TypeScript 友好
- **node-postgres**: PostgreSQL 驱动

### MCP (Model Context Protocol)
- **@modelcontextprotocol/sdk**: 官方 SDK
- **stdio transport**: 简单可靠

### 部署
- **Docker**: 容器化部署
- **Docker Compose**: 本地开发和生产编排

---

## 目录结构

```
/Users/a/cc_work/RSS/
├── docker-compose.yml              # 主编排文件
├── docker-compose.prod.yml         # 生产配置
├── docker-compose.dev.yml          # 开发配置
├── init.sql                        # 数据库初始化
├── Makefile                        # 常用命令
│
├── packages/
│   ├── mcp-server/                 # MCP Server
│   │   ├── src/
│   │   │   ├── server.ts
│   │   │   ├── resources/
│   │   │   ├── tools/
│   │   │   └── prompts/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── Dockerfile
│   │
│   ├── api/                        # API Gateway
│   │   ├── src/
│   │   │   ├── index.ts
│   │   │   ├── routes/
│   │   │   ├── middleware/
│   │   │   └── db/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── Dockerfile
│   │
│   └── shared/                     # 共享代码
│       ├── src/
│       │   ├── types/
│       │   └── utils/
│       └── package.json
│
├── freshrss/
│   ├── data/                       # FreshRSS 数据卷
│   └── extensions/                 # 自定义扩展
│       ├── xExtension-AutoTag/
│       ├── xExtension-AISummary/
│       └── xExtension-APIBridge/
│
├── docs/
│   ├── architecture.md
│   ├── api-reference.md
│   ├── mcp-spec.md
│   └── workflow.md
│
└── scripts/
    ├── setup.sh
    ├── backup.sh
    └── migrate.sh
```

---

## 成功标准

### 功能验证
- [ ] FreshRSS 正常抓取 RSS
- [ ] 扩展正常工作（标签、摘要）
- [ ] MCP Server 响应正确
- [ ] API Gateway 查询正常
- [ ] Claude Code 可调用工具
- [ ] Obsidian 集成可用

### 性能指标
- [ ] API 响应时间 < 500ms (P95)
- [ ] 全文搜索响应 < 200ms
- [ ] MCP 工具调用 < 1s
- [ ] 并发支持 > 10 请求/秒

### 质量指标
- [ ] 代码覆盖率 > 80%
- [ ] TypeScript 类型检查通过
- [ ] 文档完整度 100%

---

## 后续扩展 (Phase 2)

1. **语义搜索**: 集成向量数据库，实现语义相似度搜索
2. **智能推荐**: 基于阅读历史推荐相关文章
3. **知识图谱**: 构建实体关系图谱
4. **多语言支持**: 自动翻译和摘要
5. **协作功能**: 分享阅读清单和笔记

---

## 风险评估

| 风险 | 概率 | 影响 | 缓解措施 |
|------|------|------|----------|
| MCP 协议变更 | 低 | 高 | 关注官方更新，预留适配层 |
| PostgreSQL 性能瓶颈 | 中 | 中 | 提前规划索引，预留分片方案 |
| FreshRSS 扩展 API 变更 | 低 | 中 | 锁定版本，关注更新日志 |
| AI 摘要质量不稳定 | 中 | 中 | 人工审核机制，逐步优化 |

---

## 资源需求

### 开发时间
- **阶段 1**: 3-4 天
- **阶段 2**: 5-6 天
- **阶段 3**: 3-4 天
- **阶段 4**: 4-5 天
- **阶段 5**: 3-4 天
- **总计**: 18-23 天（约 3-4 周）

### 基础设施
- **开发环境**: Docker Desktop + 8GB RAM
- **生产环境**: 
  - 2 vCPU
  - 4GB RAM
  - 50GB SSD

---

## 附录

### 参考资料
1. [FreshRSS 扩展开发文档](https://freshrss.github.io/FreshRSS/en/developers/03_Backend/05_Extensions.html)
2. [MCP 协议规范](https://modelcontextprotocol.io/)
3. [PostgreSQL 全文搜索](https://www.postgresql.org/docs/current/textsearch.html)
4. [pgvector 文档](https://github.com/pgvector/pgvector)

### 示例配置
- `.env.example`: 环境变量模板
- `claude-code-config.example.json`: Claude Code MCP 配置
- `obsidian-template.md`: Obsidian 导入模板

---

**计划版本**: 1.0
**最后更新**: 2024
**作者**: Plan Agent + Prometheus
