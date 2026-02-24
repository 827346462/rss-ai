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
    getFeeds(): Promise<Feed[]>;
    getFeed(feedId: number): Promise<Feed | null>;
    getArticles(feedId: number, options?: {
        limit?: number;
        since?: number;
        before?: number;
    }): Promise<Article[]>;
    getUnreadArticles(options?: {
        limit?: number;
        search?: string;
        feedId?: number;
    }): Promise<Article[]>;
    getArticle(articleId: number): Promise<Article | null>;
    markAsRead(articleIds: number[]): Promise<void>;
    markAsFavorite(articleIds: number[]): Promise<void>;
    getCategories(): Promise<Category[]>;
    addFeed(feedUrl: string, categoryId?: number): Promise<number>;
    refreshFeed(feedId: number): Promise<void>;
    refreshAllFeeds(): Promise<void>;
    testConnection(): Promise<boolean>;
}
export declare function createFreshRSSClient(): FreshRSSClient;
//# sourceMappingURL=freshrss.d.ts.map