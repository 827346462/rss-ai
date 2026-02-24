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
    getFeeds(): FeedConfig[];
    parseFeed(feedConfig: FeedConfig): Promise<Parser.Output<unknown> | null>;
    getAllArticles(options?: {
        limit?: number;
    }): Promise<RSSArticle[]>;
    getFeedArticles(feedId: string, options?: {
        limit?: number;
    }): Promise<RSSArticle[]>;
    searchArticles(query: string, options?: {
        limit?: number;
    }): Promise<RSSArticle[]>;
    getArticle(articleId: string): Promise<RSSArticle | null>;
    getRecentArticles(options?: {
        limit?: number;
        feedId?: string;
    }): Promise<RSSArticle[]>;
    refreshFeeds(): Promise<void>;
    getCategories(): string[];
    testConnection(): Promise<boolean>;
    private extractKeywords;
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
    generateSummary(article: RSSArticle, maxLength?: number): string;
    getArticlesByDateRange(options?: {
        dateFrom?: Date;
        dateTo?: Date;
        limit?: number;
    }): Promise<RSSArticle[]>;
}
export declare function createRSSClient(): RSSClient;
//# sourceMappingURL=rss.d.ts.map