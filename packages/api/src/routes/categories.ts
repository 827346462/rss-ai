import { Hono } from 'hono';
import { RSSClient } from '../services/rss.js';

export function createCategoriesRouter(client: RSSClient) {
  const router = new Hono();

  router.get('/', async (c) => {
    try {
      const categories = client.getCategories();
      return c.json({
        total: categories.length,
        categories,
      });
    } catch (error) {
      return c.json({ error: error instanceof Error ? error.message : 'Unknown error' }, 500);
    }
  });

  return router;
}
