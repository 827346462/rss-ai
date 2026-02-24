import 'dotenv/config';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { serve } from '@hono/node-server';
import { createFeedsRouter } from './routes/feeds.js';
import { createArticlesRouter } from './routes/articles.js';
import { createSearchRouter } from './routes/search.js';
import { createCategoriesRouter } from './routes/categories.js';
import { createTrendsRouter } from './routes/trends.js';
import { createRSSClient } from './services/rss.js';
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const app = new Hono();
app.use('/*', cors());
app.get('/', (c) => {
    const html = readFileSync(join(__dirname, 'index.html'), 'utf-8');
    return c.html(html);
});
app.get('/api/health', (c) => c.json({ status: 'ok', timestamp: new Date().toISOString() }));
const client = createRSSClient();
app.get('/api/status', async (c) => {
    try {
        const connected = await client.testConnection();
        return c.json({
            rss: connected ? 'connected' : 'disconnected',
            timestamp: new Date().toISOString(),
        });
    }
    catch (error) {
        return c.json({
            rss: 'error',
            error: error instanceof Error ? error.message : 'Unknown error',
            timestamp: new Date().toISOString(),
        });
    }
});
const feedsRouter = createFeedsRouter(client);
const articlesRouter = createArticlesRouter(client);
const searchRouter = createSearchRouter(client);
const categoriesRouter = createCategoriesRouter(client);
const trendsRouter = createTrendsRouter(client);
app.route('/api/feeds', feedsRouter);
app.route('/api/articles', articlesRouter);
app.route('/api/search', searchRouter);
app.route('/api/categories', categoriesRouter);
app.route('/api/trends', trendsRouter);
app.notFound((c) => c.json({ error: 'Not found' }, 404));
const PORT = parseInt(process.env.PORT || '3000');
console.log(`RSS API Gateway starting on port ${PORT}...`);
serve({
    fetch: app.fetch,
    port: PORT,
});
//# sourceMappingURL=index.js.map