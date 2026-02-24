import { Hono } from 'hono';
export function createSearchRouter(client) {
    const router = new Hono();
    router.get('/', async (c) => {
        try {
            const query = c.req.query('q');
            const page = parseInt(c.req.query('page') || '1');
            const limit = parseInt(c.req.query('limit') || '20');
            if (!query) {
                return c.json({ error: 'Missing search query parameter (q)' }, 400);
            }
            const articles = await client.searchArticles(query, { limit: Math.min(limit * page, 100) });
            const start = (page - 1) * limit;
            const paged = articles.slice(start, start + limit);
            return c.json({
                total: articles.length,
                page,
                per_page: limit,
                results: paged.map(a => ({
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
    return router;
}
//# sourceMappingURL=search.js.map