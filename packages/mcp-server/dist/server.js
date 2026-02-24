import { CallToolRequestSchema, ListResourcesRequestSchema, ListToolsRequestSchema, ReadResourceRequestSchema, Server, StdioServerTransport, } from '@modelcontextprotocol/sdk/server/index.js';
import { createFreshRSSClient } from './client/freshrss.js';
class RSSMCPServer {
    server;
    client;
    tools = [];
    constructor(client) {
        this.client = client;
        this.server = new Server({
            name: 'rss-mcp-server',
            version: '1.0.0',
        }, {
            capabilities: {
                resources: {},
                tools: {},
            },
        });
        this.registerTools();
        this.setupHandlers();
    }
    registerTools() {
        this.tools = [
            {
                name: 'search_articles',
                description: 'Search articles by keywords, date range, or feed. Returns matching articles with metadata.',
                inputSchema: {
                    type: 'object',
                    properties: {
                        query: { type: 'string', description: 'Search query (searches in title and content)' },
                        feed_id: { type: 'number', description: 'Filter by specific feed ID' },
                        limit: { type: 'number', description: 'Maximum number of results (default: 10, max: 100)', default: 10 },
                        date_from: { type: 'string', description: 'Start date (ISO 8601 format)' },
                        date_to: { type: 'string', description: 'End date (ISO 8601 format)' },
                    },
                    required: ['query'],
                },
                handler: async (client, args) => {
                    const { query, feed_id, limit = 10, date_from, date_to } = args;
                    const articles = await client.getUnreadArticles({
                        search: query,
                        feedId: feed_id,
                        limit: Math.min(limit, 100),
                    });
                    let filtered = articles;
                    if (date_from) {
                        const from = new Date(date_from).getTime() / 1000;
                        filtered = filtered.filter(a => a.published >= from);
                    }
                    if (date_to) {
                        const to = new Date(date_to).getTime() / 1000;
                        filtered = filtered.filter(a => a.published <= to);
                    }
                    return {
                        total: filtered.length,
                        results: filtered.slice(0, limit).map(a => ({
                            id: a.id,
                            title: a.title,
                            summary: a.summary?.substring(0, 300) || a.content?.substring(0, 300),
                            link: a.link,
                            author: a.author,
                            published: new Date(a.published * 1000).toISOString(),
                            feed_id: a.feedId,
                        })),
                    };
                },
            },
            {
                name: 'get_article',
                description: 'Get full article content by ID',
                inputSchema: {
                    type: 'object',
                    properties: {
                        id: { type: 'number', description: 'Article ID' },
                    },
                    required: ['id'],
                },
                handler: async (client, args) => {
                    const { id } = args;
                    const article = await client.getArticle(id);
                    if (!article) {
                        return { error: 'Article not found' };
                    }
                    return {
                        id: article.id,
                        title: article.title,
                        content: article.content,
                        summary: article.summary,
                        link: article.link,
                        author: article.author,
                        published: new Date(article.published * 1000).toISOString(),
                        feed_id: article.feedId,
                    };
                },
            },
            {
                name: 'get_feeds',
                description: 'Get all subscribed RSS feeds',
                inputSchema: {
                    type: 'object',
                    properties: {},
                },
                handler: async (client) => {
                    const feeds = await client.getFeeds();
                    return {
                        feeds: feeds.map(f => ({
                            id: f.id,
                            title: f.title,
                            url: f.url,
                            category: f.category?.name,
                            entries: f.entries,
                            last_build: f.lastBuildDate ? new Date(f.lastBuildDate * 1000).toISOString() : null,
                        })),
                    };
                },
            },
            {
                name: 'get_recent_articles',
                description: 'Get recent articles, optionally filtered by feed',
                inputSchema: {
                    type: 'object',
                    properties: {
                        feed_id: { type: 'number', description: 'Filter by feed ID' },
                        limit: { type: 'number', description: 'Number of articles (default: 20, max: 100)', default: 20 },
                    },
                },
                handler: async (client, args) => {
                    const { feed_id, limit = 20 } = args;
                    const articles = feed_id
                        ? await client.getArticles(feed_id, { limit: Math.min(limit, 100) })
                        : await client.getUnreadArticles({ limit: Math.min(limit, 100) });
                    return {
                        total: articles.length,
                        articles: articles.map(a => ({
                            id: a.id,
                            title: a.title,
                            summary: a.summary?.substring(0, 300) || a.content?.substring(0, 300),
                            link: a.link,
                            author: a.author,
                            published: new Date(a.published * 1000).toISOString(),
                            feed_id: a.feedId,
                        })),
                    };
                },
            },
            {
                name: 'mark_as_read',
                description: 'Mark articles as read',
                inputSchema: {
                    type: 'object',
                    properties: {
                        article_ids: { type: 'array', items: { type: 'number' }, description: 'List of article IDs to mark as read' },
                    },
                    required: ['article_ids'],
                },
                handler: async (client, args) => {
                    const { article_ids } = args;
                    await client.markAsRead(article_ids);
                    return { success: true, marked_count: article_ids.length };
                },
            },
            {
                name: 'mark_as_favorite',
                description: 'Mark articles as favorite',
                inputSchema: {
                    type: 'object',
                    properties: {
                        article_ids: { type: 'array', items: { type: 'number' }, description: 'List of article IDs to mark as favorite' },
                    },
                    required: ['article_ids'],
                },
                handler: async (client, args) => {
                    const { article_ids } = args;
                    await client.markAsFavorite(article_ids);
                    return { success: true, marked_count: article_ids.length };
                },
            },
            {
                name: 'refresh_feeds',
                description: 'Refresh all RSS feeds to fetch new articles',
                inputSchema: {
                    type: 'object',
                    properties: {},
                },
                handler: async (client) => {
                    await client.refreshAllFeeds();
                    return { success: true, message: 'All feeds refreshed' };
                },
            },
            {
                name: 'get_categories',
                description: 'Get all feed categories',
                inputSchema: {
                    type: 'object',
                    properties: {},
                },
                handler: async (client) => {
                    const categories = await client.getCategories();
                    return { categories };
                },
            },
        ];
    }
    setupHandlers() {
        this.server.setRequestHandler(ListResourcesRequestSchema, async () => {
            const resources = [
                {
                    uri: 'rss://feeds',
                    name: 'RSS Feeds',
                    mimeType: 'application/json',
                    description: 'List of all subscribed RSS feeds with metadata',
                },
                {
                    uri: 'rss://articles/recent',
                    name: 'Recent Articles',
                    mimeType: 'application/json',
                    description: 'Most recent unread articles from all feeds',
                },
                {
                    uri: 'rss://categories',
                    name: 'Feed Categories',
                    mimeType: 'application/json',
                    description: 'All feed categories',
                },
            ];
            return { resources };
        });
        this.server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
            const uri = request.params.uri;
            if (uri === 'rss://feeds') {
                const feeds = await this.client.getFeeds();
                return {
                    contents: [{
                            uri,
                            mimeType: 'application/json',
                            text: JSON.stringify({ feeds }, null, 2),
                        }],
                };
            }
            if (uri === 'rss://articles/recent') {
                const articles = await this.client.getUnreadArticles({ limit: 50 });
                return {
                    contents: [{
                            uri,
                            mimeType: 'application/json',
                            text: JSON.stringify({ articles }, null, 2),
                        }],
                };
            }
            if (uri === 'rss://categories') {
                const categories = await this.client.getCategories();
                return {
                    contents: [{
                            uri,
                            mimeType: 'application/json',
                            text: JSON.stringify({ categories }, null, 2),
                        }],
                };
            }
            throw new Error(`Unknown resource: ${uri}`);
        });
        this.server.setRequestHandler(ListToolsRequestSchema, async () => {
            return {
                tools: this.tools.map(t => ({
                    name: t.name,
                    description: t.description,
                    inputSchema: t.inputSchema,
                })),
            };
        });
        this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
            const { name, arguments: args } = request.params;
            const tool = this.tools.find(t => t.name === name);
            if (!tool) {
                return {
                    content: [{ type: 'text', text: `Unknown tool: ${name}` }],
                    isError: true,
                };
            }
            try {
                const result = await tool.handler(this.client, args);
                return {
                    content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
                };
            }
            catch (error) {
                return {
                    content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }],
                    isError: true,
                };
            }
        });
    }
    async run() {
        const transport = new StdioServerTransport();
        await this.server.connect(transport);
        console.error('RSS MCP Server running on stdio');
    }
}
async function main() {
    try {
        const client = createFreshRSSClient();
        const server = new RSSMCPServer(client);
        await server.run();
    }
    catch (error) {
        console.error('Failed to start RSS MCP Server:', error);
        process.exit(1);
    }
}
main();
//# sourceMappingURL=server.js.map