/**
 * FreshRSS API Client
 * Interfaces with FreshRSS via its REST API
 */
export class FreshRSSClient {
    baseUrl;
    apiToken;
    constructor(config) {
        this.baseUrl = config.baseUrl.replace(/\/$/, '');
        this.apiToken = config.apiToken;
    }
    async request(endpoint, options = {}) {
        const url = `${this.baseUrl}/api/${endpoint}&api_token=${this.apiToken}`;
        const response = await fetch(url, {
            ...options,
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
                ...options.headers,
            },
        });
        if (!response.ok) {
            throw new Error(`FreshRSS API error: ${response.status} ${response.statusText} - ${await response.text()}`);
        }
        return response.json();
    }
    /**
     * Get all feeds
     */
    async getFeeds() {
        const result = await this.request('feeds.json');
        return result.feeds || [];
    }
    /**
     * Get a specific feed by ID
     */
    async getFeed(feedId) {
        const feeds = await this.getFeeds();
        return feeds.find(f => f.id === feedId) || null;
    }
    /**
     * Get articles from a specific feed
     */
    async getArticles(feedId, options = {}) {
        const params = new URLSearchParams({
            n: String(options.limit || 20),
        });
        if (options.since) {
            params.set('since', String(options.since));
        }
        if (options.before) {
            params.set('before', String(options.before));
        }
        const result = await this.request(`feeds/${feedId}/items.json?${params}`);
        return result.items || [];
    }
    /**
     * Get unread articles
     */
    async getUnreadArticles(options = {}) {
        const params = new URLSearchParams({
            n: String(options.limit || 20),
            output: 'unread',
        });
        if (options.search) {
            params.set('search', options.search);
        }
        if (options.feedId) {
            params.set('feedId', String(options.feedId));
        }
        const result = await this.request(`articles.json?${params}`);
        return result.items || [];
    }
    /**
     * Get a specific article by ID
     */
    async getArticle(articleId) {
        const result = await this.request(`articles/${articleId}.json`);
        return result.items?.[0] || null;
    }
    /**
     * Mark articles as read
     */
    async markAsRead(articleIds) {
        await this.request('articles.json', {
            method: 'POST',
            body: JSON.stringify({
                a: 'read',
                ids: articleIds,
            }),
        });
    }
    /**
     * Mark articles as favorite
     */
    async markAsFavorite(articleIds) {
        await this.request('articles.json', {
            method: 'POST',
            body: JSON.stringify({
                a: 'favorite',
                ids: articleIds,
            }),
        });
    }
    /**
     * Get all categories
     */
    async getCategories() {
        const result = await this.request('categories.json');
        return result.categories || [];
    }
    /**
     * Add a new feed
     */
    async addFeed(feedUrl, categoryId) {
        const params = new URLSearchParams({ url: feedUrl });
        if (categoryId) {
            params.set('cat_id', String(categoryId));
        }
        const result = await this.request(`feeds.json?${params}`, { method: 'POST' });
        return result.id;
    }
    /**
     * Refresh a specific feed
     */
    async refreshFeed(feedId) {
        await this.request(`feeds/${feedId}/refresh.json`, { method: 'POST' });
    }
    /**
     * Refresh all feeds
     */
    async refreshAllFeeds() {
        await this.request('feeds/refreshAll.json', { method: 'POST' });
    }
    /**
     * Test connection - returns true if successful
     */
    async testConnection() {
        try {
            await this.getFeeds();
            return true;
        }
        catch {
            return false;
        }
    }
}
/**
 * Create a FreshRSS client from environment variables
 */
export function createFreshRSSClient() {
    const baseUrl = process.env.FRESHRSS_URL || 'http://localhost:8080';
    const apiToken = process.env.FRESHRSS_TOKEN;
    if (!apiToken) {
        throw new Error('FRESHRSS_TOKEN environment variable is required');
    }
    return new FreshRSSClient({ baseUrl, apiToken });
}
//# sourceMappingURL=freshrss.js.map