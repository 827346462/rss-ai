import { Hono } from 'hono';
export function createFeedsRouter(client) {
    const router = new Hono();
    router.get('/', async (c) => {
        try {
            const feeds = client.getFeeds();
            return c.json({
                total: feeds.length,
                feeds: feeds.map(f => ({
                    id: f.id,
                    title: f.title,
                    url: f.url,
                    category: f.category,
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
            const articles = await client.getFeedArticles(id, { limit: 50 });
            if (articles.length === 0) {
                return c.json({ error: 'Feed not found' }, 404);
            }
            return c.json({
                feed: {
                    id,
                    title: articles[0].feedTitle,
                    articles
                }
            });
        }
        catch (error) {
            return c.json({ error: error instanceof Error ? error.message : 'Unknown error' }, 500);
        }
    });
    router.post('/refresh', async (c) => {
        try {
            await client.refreshFeeds();
            return c.json({ success: true, message: 'All feeds refreshed (cache cleared)' });
        }
        catch (error) {
            return c.json({ error: error instanceof Error ? error.message : 'Unknown error' }, 500);
        }
    });
    return router;
}
//# sourceMappingURL=feeds.js.map