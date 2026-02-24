/**
 * FreshRSS API Client
 * Interfaces with FreshRSS via its REST API
 */
export interface FreshRSSConfig {
    baseUrl: string;
    apiToken: string;
}
export interface Feed {
    id: number;
    title: string;
    url: string;
    category: {
        id: number;
        name: string;
    };
    entries: number;
    lastBuildDate: number;
}
export interface Article {
    id: number;
    title: string;
    content: string;
    summary: string;
    link: string;
    author: string;
    published: number;
    updated: number;
    feedId: number;
}
export interface Category {
    id: number;
    name: string;
}
export declare class FreshRSSClient {
    private baseUrl;
    private apiToken;
    constructor(config: FreshRSSConfig);
    private request;
    /**
     * Get all feeds
     */
    getFeeds(): Promise<Feed[]>;
    /**
     * Get a specific feed by ID
     */
    getFeed(feedId: number): Promise<Feed | null>;
    /**
     * Get articles from a specific feed
     */
    getArticles(feedId: number, options?: {
        limit?: number;
        since?: number;
        before?: number;
    }): Promise<Article[]>;
    /**
     * Get unread articles
     */
    getUnreadArticles(options?: {
        limit?: number;
        search?: string;
        feedId?: number;
    }): Promise<Article[]>;
    /**
     * Get a specific article by ID
     */
    getArticle(articleId: number): Promise<Article | null>;
    /**
     * Mark articles as read
     */
    markAsRead(articleIds: number[]): Promise<void>;
    /**
     * Mark articles as favorite
     */
    markAsFavorite(articleIds: number[]): Promise<void>;
    /**
     * Get all categories
     */
    getCategories(): Promise<Category[]>;
    /**
     * Add a new feed
     */
    addFeed(feedUrl: string, categoryId?: number): Promise<number>;
    /**
     * Refresh a specific feed
     */
    refreshFeed(feedId: number): Promise<void>;
    /**
     * Refresh all feeds
     */
    refreshAllFeeds(): Promise<void>;
    /**
     * Test connection - returns true if successful
     */
    testConnection(): Promise<boolean>;
}
/**
 * Create a FreshRSS client from environment variables
 */
export declare function createFreshRSSClient(): FreshRSSClient;
//# sourceMappingURL=freshrss.d.ts.map