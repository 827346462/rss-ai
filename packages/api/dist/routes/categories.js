import { Hono } from 'hono';
export function createCategoriesRouter(client) {
    const router = new Hono();
    router.get('/', async (c) => {
        try {
            const categories = client.getCategories();
            return c.json({
                total: categories.length,
                categories,
            });
        }
        catch (error) {
            return c.json({ error: error instanceof Error ? error.message : 'Unknown error' }, 500);
        }
    });
    return router;
}
//# sourceMappingURL=categories.js.map