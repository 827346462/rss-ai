/**
 * RSS Parser Client
 * Directly parses RSS/Atom feeds using rss-parser
 */
import Parser from 'rss-parser';
export interface RSSFeed {
    id: string;
    title: string;
    url: string;
    link: string;
    description?: string;
    lastBuildDate?: Date;
}
export interface RSSArticle {
    id: string;
    title: string;
    content: string;
    summary: string;
    link: string;
    author?: string;
    published: Date;
    feedId: string;
    feedTitle: string;
}
export interface FeedConfig {
    id: string;
    title: string;
    url: string;
    category?: string;
}
export declare class RSSClient {
    private parser;
    private feeds;
    private feedCache;
    private cacheTimeout;
    constructor(feeds?: FeedConfig[]);
    /**
     * Get all configured feeds
     */
    getFeeds(): FeedConfig[];
    /**
     * Parse a single feed
     */
    parseFeed(feedConfig: FeedConfig): Promise<Parser.Output<unknown> | null>;
    /**
     * Get all articles from all feeds
     */
    getAllArticles(options?: {
        limit?: number;
    }): Promise<RSSArticle[]>;
    /**
     * Get articles from a specific feed
     */
    getFeedArticles(feedId: string, options?: {
        limit?: number;
    }): Promise<RSSArticle[]>;
    /**
     * Search articles by query
     */
    searchArticles(query: string, options?: {
        limit?: number;
    }): Promise<RSSArticle[]>;
    /**
     * Get a specific article by ID
     */
    getArticle(articleId: string): Promise<RSSArticle | null>;
    /**
     * Get recent articles
     */
    getRecentArticles(options?: {
        limit?: number;
        feedId?: string;
    }): Promise<RSSArticle[]>;
    /**
     * Refresh all feeds (clear cache)
     */
    refreshFeeds(): Promise<void>;
    /**
     * Get categories from feeds
     */
    getCategories(): string[];
    /**
     * Test connection - returns true if at least one feed works
     */
    testConnection(): Promise<boolean>;
    /**
     * Extract keywords from articles (simple frequency-based)
     */
    private extractKeywords;
    /**
     * Get trending topics from recent articles
     */
    getTrends(options?: {
        days?: number;
        limit?: number;
    }): Promise<{
        keywords: {
            keyword: string;
            count: number;
        }[];
        article_count: number;
        period_days: number;
    }>;
    /**
     * Generate a simple summary of an article (extractive summarization)
     */
    generateSummary(article: RSSArticle, maxLength?: number): string;
    /**
     * Get articles by date range
     */
    getArticlesByDateRange(options?: {
        dateFrom?: Date;
        dateTo?: Date;
        limit?: number;
    }): Promise<RSSArticle[]>;
}
/**
 * Create RSS client from environment or default feeds
 */
export declare function createRSSClient(): RSSClient;
//# sourceMappingURL=rss.d.ts.map