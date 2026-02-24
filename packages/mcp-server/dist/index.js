import 'dotenv/config';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { createRSSClient } from './client/rss.js';
function createServer(client) {
    const server = new McpServer({
        name: 'rss-mcp-server',
        version: '1.0.0',
    }, {
        capabilities: {
            resources: {},
            tools: {},
        },
    });
    server.registerTool('search_articles', {
        title: 'Search Articles',
        description: 'Search articles by keywords across all RSS feeds. Returns matching articles with metadata.',
        inputSchema: {
            query: z.string().describe('Search query (searches in title, summary and content)'),
            limit: z.number().optional().describe('Maximum number of results (default: 10, max: 100)').default(10),
        },
    }, async ({ query, limit = 10 }) => {
        const articles = await client.searchArticles(query, { limit: Math.min(limit, 100) });
        const results = articles.map((a) => ({
            id: a.id,
            title: a.title,
            summary: a.summary?.substring(0, 300) || a.content?.substring(0, 300),
            link: a.link,
            author: a.author,
            published: a.published.toISOString(),
            feed_id: a.feedId,
            feed_title: a.feedTitle,
        }));
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify({ total: articles.length, results }, null, 2),
                },
            ],
        };
    });
    server.registerTool('get_article', {
        title: 'Get Article',
        description: 'Get full article content by ID',
        inputSchema: {
            id: z.string().describe('Article ID'),
        },
    }, async ({ id }) => {
        const article = await client.getArticle(id);
        if (!article) {
            return {
                content: [{ type: 'text', text: JSON.stringify({ error: 'Article not found' }) }],
                isError: true,
            };
        }
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify({
                        id: article.id,
                        title: article.title,
                        content: article.content,
                        summary: article.summary,
                        link: article.link,
                        author: article.author,
                        published: article.published.toISOString(),
                        feed_id: article.feedId,
                        feed_title: article.feedTitle,
                    }),
                },
            ],
        };
    });
    server.registerTool('get_feeds', {
        title: 'Get Feeds',
        description: 'Get all subscribed RSS feeds',
        inputSchema: {},
    }, async () => {
        const feeds = client.getFeeds();
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify({
                        feeds: feeds.map((f) => ({
                            id: f.id,
                            title: f.title,
                            url: f.url,
                            category: f.category,
                        })),
                    }),
                },
            ],
        };
    });
    server.registerTool('get_recent_articles', {
        title: 'Get Recent Articles',
        description: 'Get recent articles, optionally filtered by feed',
        inputSchema: {
            feed_id: z.string().optional().describe('Filter by feed ID'),
            limit: z.number().optional().describe('Number of articles (default: 20, max: 100)').default(20),
        },
    }, async ({ feed_id, limit = 20 }) => {
        const articles = await client.getRecentArticles({
            feedId: feed_id,
            limit: Math.min(limit, 100)
        });
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify({
                        total: articles.length,
                        articles: articles.map((a) => ({
                            id: a.id,
                            title: a.title,
                            summary: a.summary?.substring(0, 300) || a.content?.substring(0, 300),
                            link: a.link,
                            author: a.author,
                            published: a.published.toISOString(),
                            feed_id: a.feedId,
                            feed_title: a.feedTitle,
                        })),
                    }),
                },
            ],
        };
    });
    server.registerTool('refresh_feeds', {
        title: 'Refresh Feeds',
        description: 'Refresh all RSS feeds to fetch new articles (clears cache)',
        inputSchema: {},
    }, async () => {
        await client.refreshFeeds();
        return {
            content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'All feeds refreshed (cache cleared)' }) }],
        };
    });
    server.registerTool('get_categories', {
        title: 'Get Categories',
        description: 'Get all feed categories',
        inputSchema: {},
    }, async () => {
        const categories = client.getCategories();
        return {
            content: [{ type: 'text', text: JSON.stringify({ categories }) }],
        };
    });
    server.registerTool('get_trends', {
        title: 'Get Trends',
        description: 'Get trending topics from recent articles based on keyword frequency analysis',
        inputSchema: {
            days: z.number().optional().describe('Number of days to analyze (default: 7)').default(7),
            limit: z.number().optional().describe('Maximum number of keywords to return (default: 10)').default(10),
        },
    }, async ({ days = 7, limit = 10 }) => {
        const trends = await client.getTrends({ days, limit });
        return {
            content: [{ type: 'text', text: JSON.stringify(trends) }],
        };
    });
    server.registerTool('summarize_article', {
        title: 'Summarize Article',
        description: 'Generate a summary for a specific article',
        inputSchema: {
            id: z.string().describe('Article ID'),
            max_length: z.number().optional().describe('Maximum summary length (default: 200)').default(200),
        },
    }, async ({ id, max_length = 200 }) => {
        const article = await client.getArticle(id);
        if (!article) {
            return {
                content: [{ type: 'text', text: JSON.stringify({ error: 'Article not found' }) }],
                isError: true,
            };
        }
        const summary = client.generateSummary(article, max_length);
        return {
            content: [{ type: 'text', text: JSON.stringify({ id: article.id, title: article.title, summary }) }],
        };
    });
    server.registerTool('get_articles_by_date', {
        title: 'Get Articles by Date',
        description: 'Get articles within a date range',
        inputSchema: {
            date_from: z.string().optional().describe('Start date (ISO format, e.g., 2024-01-01)'),
            date_to: z.string().optional().describe('End date (ISO format, e.g., 2024-01-31)'),
            limit: z.number().optional().describe('Maximum number of articles (default: 50)').default(50),
        },
    }, async ({ date_from, date_to, limit = 50 }) => {
        const articles = await client.getArticlesByDateRange({
            dateFrom: date_from ? new Date(date_from) : undefined,
            dateTo: date_to ? new Date(date_to) : undefined,
            limit,
        });
        return {
            content: [{
                    type: 'text',
                    text: JSON.stringify({
                        total: articles.length,
                        articles: articles.map((a) => ({
                            id: a.id,
                            title: a.title,
                            published: a.published.toISOString(),
                            feed_id: a.feedId,
                            feed_title: a.feedTitle,
                        })),
                    }),
                }],
        };
    });
    server.registerResource('feeds', 'rss://feeds', {
        title: 'RSS Feeds',
        mimeType: 'application/json',
        description: 'List of all subscribed RSS feeds with metadata',
    }, async () => {
        const feeds = client.getFeeds();
        return {
            contents: [
                {
                    uri: 'rss://feeds',
                    mimeType: 'application/json',
                    text: JSON.stringify({ feeds }, null, 2),
                },
            ],
        };
    });
    server.registerResource('recent-articles', 'rss://articles/recent', {
        title: 'Recent Articles',
        mimeType: 'application/json',
        description: 'Most recent articles from all feeds',
    }, async () => {
        const articles = await client.getRecentArticles({ limit: 50 });
        return {
            contents: [
                {
                    uri: 'rss://articles/recent',
                    mimeType: 'application/json',
                    text: JSON.stringify({ articles }, null, 2),
                },
            ],
        };
    });
    server.registerResource('categories', 'rss://categories', {
        title: 'Feed Categories',
        mimeType: 'application/json',
        description: 'All feed categories',
    }, async () => {
        const categories = client.getCategories();
        return {
            contents: [
                {
                    uri: 'rss://categories',
                    mimeType: 'application/json',
                    text: JSON.stringify({ categories }, null, 2),
                },
            ],
        };
    });
    return server;
}
async function main() {
    try {
        const client = createRSSClient();
        const connected = await client.testConnection();
        if (!connected) {
            console.error('Failed to connect to RSS feeds. Please check your network.');
            process.exit(1);
        }
        console.error('Connected to RSS feeds successfully');
        const server = createServer(client);
        const transport = new StdioServerTransport();
        await server.connect(transport);
        console.error('RSS MCP Server running on stdio');
    }
    catch (error) {
        console.error('Failed to start RSS MCP Server:', error);
        process.exit(1);
    }
}
main();
//# sourceMappingURL=index.js.map