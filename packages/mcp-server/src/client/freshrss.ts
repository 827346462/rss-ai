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
  category: { id: number; name: string };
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

export class FreshRSSClient {
  private baseUrl: string;
  private apiToken: string;

  constructor(config: FreshRSSConfig) {
    this.baseUrl = config.baseUrl.replace(/\/$/, '');
    this.apiToken = config.apiToken;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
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

    return response.json() as Promise<T>;
  }

  /**
   * Get all feeds
   */
  async getFeeds(): Promise<Feed[]> {
    const result = await this.request<{ feeds: Feed[] }>('feeds.json');
    return result.feeds || [];
  }

  /**
   * Get a specific feed by ID
   */
  async getFeed(feedId: number): Promise<Feed | null> {
    const feeds = await this.getFeeds();
    return feeds.find(f => f.id === feedId) || null;
  }

  /**
   * Get articles from a specific feed
   */
  async getArticles(feedId: number, options: {
    limit?: number;
    since?: number;
    before?: number;
  } = {}): Promise<Article[]> {
    const params = new URLSearchParams({
      n: String(options.limit || 20),
    });
    
    if (options.since) {
      params.set('since', String(options.since));
    }
    if (options.before) {
      params.set('before', String(options.before));
    }

    const result = await this.request<{ items: Article[] }>(
      `feeds/${feedId}/items.json?${params}`
    );
    return result.items || [];
  }

  /**
   * Get unread articles
   */
  async getUnreadArticles(options: {
    limit?: number;
    search?: string;
    feedId?: number;
  } = {}): Promise<Article[]> {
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

    const result = await this.request<{ items: Article[] }>(
      `articles.json?${params}`
    );
    return result.items || [];
  }

  /**
   * Get a specific article by ID
   */
  async getArticle(articleId: number): Promise<Article | null> {
    const result = await this.request<{ items: Article[] }>(
      `articles/${articleId}.json`
    );
    return result.items?.[0] || null;
  }

  /**
   * Mark articles as read
   */
  async markAsRead(articleIds: number[]): Promise<void> {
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
  async markAsFavorite(articleIds: number[]): Promise<void> {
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
  async getCategories(): Promise<Category[]> {
    const result = await this.request<{ categories: Category[] }>('categories.json');
    return result.categories || [];
  }

  /**
   * Add a new feed
   */
  async addFeed(feedUrl: string, categoryId?: number): Promise<number> {
    const params = new URLSearchParams({ url: feedUrl });
    if (categoryId) {
      params.set('cat_id', String(categoryId));
    }

    const result = await this.request<{ id: number }>(
      `feeds.json?${params}`,
      { method: 'POST' }
    );
    return result.id;
  }

  /**
   * Refresh a specific feed
   */
  async refreshFeed(feedId: number): Promise<void> {
    await this.request(`feeds/${feedId}/refresh.json`, { method: 'POST' });
  }

  /**
   * Refresh all feeds
   */
  async refreshAllFeeds(): Promise<void> {
    await this.request('feeds/refreshAll.json', { method: 'POST' });
  }

  /**
   * Test connection - returns true if successful
   */
  async testConnection(): Promise<boolean> {
    try {
      await this.getFeeds();
      return true;
    } catch {
      return false;
    }
  }
}

/**
 * Create a FreshRSS client from environment variables
 */
export function createFreshRSSClient(): FreshRSSClient {
  const baseUrl = process.env.FRESHRSS_URL || 'http://localhost:8080';
  const apiToken = process.env.FRESHRSS_TOKEN;

  if (!apiToken) {
    throw new Error('FRESHRSS_TOKEN environment variable is required');
  }

  return new FreshRSSClient({ baseUrl, apiToken });
}
