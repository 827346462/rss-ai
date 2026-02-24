import { Hono } from 'hono';
import { RSSClient } from '../services/rss.js';

export function createTrendsRouter(client: RSSClient) {
  const router = new Hono();

  router.get('/', async (c) => {
    try {
      const days = parseInt(c.req.query('days') || '7');
      const limit = parseInt(c.req.query('limit') || '10');

      const trends = await client.getTrends({ days, limit });
      return c.json(trends);
    } catch (error) {
      return c.json({ error: error instanceof Error ? error.message : 'Unknown error' }, 500);
    }
  });

  return router;
}
