import { describe, it, expect, beforeAll } from '@jest/globals';
import { RSSClient } from '../src/client/rss.js';
describe('RSSClient', () => {
    let client;
    beforeAll(() => {
        const testFeeds = [
            { id: 'test-feed-1', title: 'Test Feed 1', url: 'https://simonwillison.net/atom/everything/', category: 'Tech' },
            { id: 'test-feed-2', title: 'Test Feed 2', url: 'https://overreacted.io/rss.xml', category: 'Tech' },
        ];
        client = new RSSClient(testFeeds);
    });
    it('should load configured feeds', () => {
        const feeds = client.getFeeds();
        expect(feeds).toHaveLength(2);
        expect(feeds[0].id).toBe('test-feed-1');
    });
    it('should get categories from feeds', () => {
        const categories = client.getCategories();
        expect(categories).toContain('Tech');
    });
    it('should search articles by query', async () => {
        const articles = await client.searchArticles('AI', { limit: 5 });
        expect(Array.isArray(articles)).toBe(true);
    }, 30000);
    it('should get recent articles', async () => {
        const articles = await client.getRecentArticles({ limit: 10 });
        expect(Array.isArray(articles)).toBe(true);
        expect(articles.length).toBeGreaterThan(0);
    }, 30000);
    it('should refresh feeds (clear cache)', async () => {
        await client.refreshFeeds();
        const articles = await client.getRecentArticles({ limit: 1 });
        expect(Array.isArray(articles)).toBe(true);
    }, 30000);
});
//# sourceMappingURL=rss.test.js.map