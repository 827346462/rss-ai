import { Hono } from 'hono';
export function createArticlesRouter(client) {
    const router = new Hono();
    router.get('/', async (c) => {
        try {
            const feedId = c.req.query('feed_id');
            const limit = parseInt(c.req.query('limit') || '20');
            const articles = await client.getRecentArticles({
                feedId: feedId || undefined,
                limit: Math.min(limit, 100),
            });
            return c.json({
                total: articles.length,
                articles: articles.map(a => ({
                    id: a.id,
                    title: a.title,
                    summary: a.summary?.substring(0, 300) || a.content?.substring(0, 300),
                    link: a.link,
                    author: a.author,
                    published: a.published.toISOString(),
                    feed_id: a.feedId,
                })),
            });
        }
        catch (error) {
            return c.json({ error: error instanceof Error ? error.message : 'Unknown error' }, 500);
        }
    });
    router.get('/:id', async (c) => {
        try {
            const id = c.req.param('id');
            const article = await client.getArticle(id);
            if (!article) {
                return c.json({ error: 'Article not found' }, 404);
            }
            return c.json({ article });
        }
        catch (error) {
            return c.json({ error: error instanceof Error ? error.message : 'Unknown error' }, 500);
        }
    });
    router.post('/:id/export', async (c) => {
        try {
            const id = c.req.param('id');
            const { format = 'markdown', include_metadata = true } = await c.req.json().catch(() => ({}));
            const article = await client.getArticle(id);
            if (!article) {
                return c.json({ error: 'Article not found' }, 404);
            }
            if (format === 'markdown') {
                let md = '';
                if (include_metadata) {
                    md += '---\n';
                    md += `title: "${article.title}"\n`;
                    md += `date: ${article.published.toISOString()}\n`;
                    md += `source: ${article.link}\n`;
                    md += `author: ${article.author || 'unknown'}\n`;
                    md += `feed_id: ${article.feedId}\n`;
                    md += '---\n\n';
                }
                md += `# ${article.title}\n\n`;
                md += article.content;
                return c.text(md);
            }
            return c.json({ article });
        }
        catch (error) {
            return c.json({ error: error instanceof Error ? error.message : 'Unknown error' }, 500);
        }
    });
    router.post('/:id/summarize', async (c) => {
        try {
            const id = c.req.param('id');
            const { max_length = 200 } = await c.req.json().catch(() => ({}));
            const article = await client.getArticle(id);
            if (!article) {
                return c.json({ error: 'Article not found' }, 404);
            }
            const summary = client.generateSummary(article, max_length);
            return c.json({ id: article.id, title: article.title, summary });
        }
        catch (error) {
            return c.json({ error: error instanceof Error ? error.message : 'Unknown error' }, 500);
        }
    });
    return router;
}
//# sourceMappingURL=articles.js.map