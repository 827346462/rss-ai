/**
 * RSS Parser Client
 * Directly parses RSS/Atom feeds using rss-parser
 */
import Parser from 'rss-parser';
// Default feeds from OPML (92 feeds)
const DEFAULT_FEEDS = [
    { id: 'simonwillison', title: 'simonwillison.net', url: 'https://simonwillison.net/atom/everything/', category: 'Tech' },
    { id: 'jeffgeerling', title: 'jeffgeerling.com', url: 'https://www.jeffgeerling.com/blog.xml', category: 'Tech' },
    { id: 'seangoedecke', title: 'seangoedecke.com', url: 'https://www.seangoedecke.com/rss.xml', category: 'Tech' },
    { id: 'krebsonsecurity', title: 'krebsonsecurity.com', url: 'https://krebsonsecurity.com/feed/', category: 'Security' },
    { id: 'daringfireball', title: 'daringfireball.net', url: 'https://daringfireball.net/feeds/main', category: 'Tech' },
    { id: 'ericmigi', title: 'ericmigi.com', url: 'https://ericmigi.com/rss.xml', category: 'Tech' },
    { id: 'antirez', title: 'antirez.com', url: 'http://antirez.com/rss', category: 'Tech' },
    { id: 'idiallo', title: 'idiallo.com', url: 'https://idiallo.com/feed.rss', category: 'Tech' },
    { id: 'maurycyz', title: 'maurycyz.com', url: 'https://maurycyz.com/index.xml', category: 'Tech' },
    { id: 'pluralistic', title: 'pluralistic.net', url: 'https://pluralistic.net/feed/', category: 'Tech' },
    { id: 'shkspr', title: 'shkspr.mobi', url: 'https://shkspr.mobi/blog/feed/', category: 'Tech' },
    { id: 'lcamtuf', title: 'lcamtuf.substack.com', url: 'https://lcamtuf.substack.com/feed', category: 'Security' },
    { id: 'mitchellh', title: 'mitchellh.com', url: 'https://mitchellh.com/feed.xml', category: 'Tech' },
    { id: 'dynomight', title: 'dynomight.net', url: 'https://dynomight.net/feed.xml', category: 'Tech' },
    { id: 'utcc', title: 'utcc.utoronto.ca/~cks', url: 'https://utcc.utoronto.ca/~cks/space/blog/?atom', category: 'Tech' },
    { id: 'xeiaso', title: 'xeiaso.net', url: 'https://xeiaso.net/blog.rss', category: 'Tech' },
    { id: 'oldnewthing', title: 'devblogs.microsoft.com/oldnewthing', url: 'https://devblogs.microsoft.com/oldnewthing/feed', category: 'Tech' },
    { id: 'righto', title: 'righto.com', url: 'https://www.righto.com/feeds/posts/default', category: 'Tech' },
    { id: 'lucumr', title: 'lucumr.pocoo.org', url: 'https://lucumr.pocoo.org/feed.atom', category: 'Tech' },
    { id: 'skyfall', title: 'skyfall.dev', url: 'https://skyfall.dev/rss.xml', category: 'Tech' },
    { id: 'garymarcus', title: 'garymarcus.substack.com', url: 'https://garymarcus.substack.com/feed', category: 'AI' },
    { id: 'rachelbythebay', title: 'rachelbythebay.com', url: 'https://rachelbythebay.com/w/atom.xml', category: 'Tech' },
    { id: 'overreacted', title: 'overreacted.io', url: 'https://overreacted.io/rss.xml', category: 'Tech' },
    { id: 'timsh', title: 'timsh.org', url: 'https://timsh.org/rss/', category: 'Tech' },
    { id: 'johndcook', title: 'johndcook.com', url: 'https://www.johndcook.com/blog/feed/', category: 'Tech' },
    { id: 'gilesthomas', title: 'gilesthomas.com', url: 'https://gilesthomas.com/feed/rss.xml', category: 'Tech' },
    { id: 'matklad', title: 'matklad.github.io', url: 'https://matklad.github.io/feed.xml', category: 'Tech' },
    { id: 'derekthompson', title: 'derekthompson.org', url: 'https://www.theatlantic.com/feed/author/derek-thompson/', category: 'Tech' },
    { id: 'evanhahn', title: 'evanhahn.com', url: 'https://evanhahn.com/feed.xml', category: 'Tech' },
    { id: 'terriblesoftware', title: 'terriblesoftware.org', url: 'https://terriblesoftware.org/feed/', category: 'Tech' },
    { id: 'rakhim', title: 'rakhim.exotext.com', url: 'https://rakhim.exotext.com/rss.xml', category: 'Tech' },
    { id: 'joanwestenberg', title: 'joanwestenberg.com', url: 'https://joanwestenberg.com/rss', category: 'Tech' },
    { id: 'xania', title: 'xania.org', url: 'https://xania.org/feed', category: 'Tech' },
    { id: 'micahflee', title: 'micahflee.com', url: 'https://micahflee.com/feed/', category: 'Security' },
    { id: 'nesbitt', title: 'nesbitt.io', url: 'https://nesbitt.io/feed.xml', category: 'Tech' },
    { id: 'construction-physics', title: 'construction-physics.com', url: 'https://www.construction-physics.com/feed', category: 'Tech' },
    { id: 'tedium', title: 'tedium.co', url: 'https://feed.tedium.co/', category: 'Tech' },
    { id: 'susam', title: 'susam.net', url: 'https://susam.net/feed.xml', category: 'Tech' },
    { id: 'entropicthoughts', title: 'entropicthoughts.com', url: 'https://entropicthoughts.com/feed.xml', category: 'Tech' },
    { id: 'hillelwayne', title: 'buttondown.com/hillelwayne', url: 'https://buttondown.com/hillelwayne/rss', category: 'Tech' },
    { id: 'dwarkesh', title: 'dwarkesh.com', url: 'https://www.dwarkeshpatel.com/feed', category: 'AI' },
    { id: 'borretti', title: 'borretti.me', url: 'https://borretti.me/feed.xml', category: 'Tech' },
    { id: 'wheresyoured', title: 'wheresyoured.at', url: 'https://www.wheresyoured.at/rss/', category: 'Tech' },
    { id: 'jayd', title: 'jayd.ml', url: 'https://jayd.ml/feed.xml', category: 'Tech' },
    { id: 'minimaxir', title: 'minimaxir.com', url: 'https://minimaxir.com/index.xml', category: 'Tech' },
    { id: 'geohot', title: 'geohot.github.io', url: 'https://geohot.github.io/blog/feed.xml', category: 'Tech' },
    { id: 'paulgraham', title: 'paulgraham.com', url: 'http://www.aaronsw.com/2002/feeds/pgessays.rss', category: 'Tech' },
    { id: 'filfre', title: 'filfre.net', url: 'https://www.filfre.net/feed/', category: 'Tech' },
    { id: 'jimnielsen', title: 'blog.jim-nielsen.com', url: 'https://blog.jim-nielsen.com/feed.xml', category: 'Tech' },
    { id: 'dfarq', title: 'dfarq.homeip.net', url: 'https://dfarq.homeip.net/feed/', category: 'Tech' },
    { id: 'jyn', title: 'jyn.dev', url: 'https://jyn.dev/atom.xml', category: 'Tech' },
    { id: 'geoffreylitt', title: 'geoffreylitt.com', url: 'https://www.geoffreylitt.com/feed.xml', category: 'Tech' },
    { id: 'downtowndougbrown', title: 'downtowndougbrown.com', url: 'https://www.downtowndougbrown.com/feed/', category: 'Tech' },
    { id: 'brutecat', title: 'brutecat.com', url: 'https://brutecat.com/rss.xml', category: 'Tech' },
    { id: 'eli', title: 'eli.thegreenplace.net', url: 'https://eli.thegreenplace.net/feeds/all.atom.xml', category: 'Tech' },
    { id: 'abortretry', title: 'abortretry.fail', url: 'https://www.abortretry.fail/feed', category: 'Tech' },
    { id: 'fabiensanglard', title: 'fabiensanglard.net', url: 'https://fabiensanglard.net/rss.xml', category: 'Tech' },
    { id: 'oldvcr', title: 'oldvcr.blogspot.com', url: 'https://oldvcr.blogspot.com/feeds/posts/default', category: 'Tech' },
    { id: 'bogdanthegeek', title: 'bogdanthegeek.github.io', url: 'https://bogdanthegeek.github.io/blog/index.xml', category: 'Tech' },
    { id: 'hugotunius', title: 'hugotunius.se', url: 'https://hugotunius.se/feed.xml', category: 'Tech' },
    { id: 'gwern', title: 'gwern.net', url: 'https://gwern.substack.com/feed', category: 'AI' },
    { id: 'berthub', title: 'berthub.eu', url: 'https://berthub.eu/articles/index.xml', category: 'Tech' },
    { id: 'chadnauseam', title: 'chadnauseam.com', url: 'https://chadnauseam.com/rss.xml', category: 'Tech' },
    { id: 'simone', title: 'simone.org', url: 'https://simone.org/feed/', category: 'Tech' },
    { id: 'it-notes', title: 'it-notes.dragas.net', url: 'https://it-notes.dragas.net/feed/', category: 'Tech' },
    { id: 'beej', title: 'beej.us', url: 'https://beej.us/blog/rss.xml', category: 'Tech' },
    { id: 'heyparis', title: 'hey.paris', url: 'https://hey.paris/index.xml', category: 'Tech' },
    { id: 'danielwirtz', title: 'danielwirtz.com', url: 'https://danielwirtz.com/rss.xml', category: 'Tech' },
    { id: 'matduggan', title: 'matduggan.com', url: 'https://matduggan.com/rss/', category: 'Tech' },
    { id: 'refactoringenglish', title: 'refactoringenglish.com', url: 'https://refactoringenglish.com/index.xml', category: 'Tech' },
    { id: 'worksonmymachine', title: 'worksonmymachine.substack.com', url: 'https://worksonmymachine.substack.com/feed', category: 'Tech' },
    { id: 'philiplaine', title: 'philiplaine.com', url: 'https://philiplaine.com/index.xml', category: 'Tech' },
    { id: 'steveblank', title: 'steveblank.com', url: 'https://steveblank.com/feed/', category: 'Tech' },
    { id: 'bernsteinbear', title: 'bernsteinbear.com', url: 'https://bernsteinbear.com/feed.xml', category: 'Tech' },
    { id: 'danieldelaney', title: 'danieldelaney.net', url: 'https://danieldelaney.net/feed', category: 'Tech' },
    { id: 'troyhunt', title: 'troyhunt.com', url: 'https://www.troyhunt.com/rss/', category: 'Security' },
    { id: 'herman', title: 'herman.bearblog.dev', url: 'https://herman.bearblog.dev/feed/', category: 'Tech' },
    { id: 'tomrenner', title: 'tomrenner.com', url: 'https://tomrenner.com/index.xml', category: 'Tech' },
    { id: 'pixelmelt', title: 'blog.pixelmelt.dev', url: 'https://blog.pixelmelt.dev/rss/', category: 'Tech' },
    { id: 'martinalderson', title: 'martinalderson.com', url: 'https://martinalderson.com/feed.xml', category: 'Tech' },
    { id: 'danielchasehooper', title: 'danielchasehooper.com', url: 'https://danielchasehooper.com/feed.xml', category: 'Tech' },
    { id: 'sgtatham', title: 'chiark.greenend.org.uk/~sgtatham', url: 'https://www.chiark.greenend.org.uk/~sgtatham/quasiblog/feed.xml', category: 'Tech' },
    { id: 'grantslatton', title: 'grantslatton.com', url: 'https://grantslatton.com/rss.xml', category: 'Tech' },
    { id: 'experimental-history', title: 'experimental-history.com', url: 'https://www.experimental-history.com/feed', category: 'Tech' },
    { id: 'anildash', title: 'anildash.com', url: 'https://anildash.com/feed.xml', category: 'Tech' },
    { id: 'aresluna', title: 'aresluna.org', url: 'https://aresluna.org/main.rss', category: 'Tech' },
    { id: 'michaelstapelberg', title: 'michael.stapelberg.ch', url: 'https://michael.stapelberg.ch/feed.xml', category: 'Tech' },
    { id: 'miguelgrinberg', title: 'miguelgrinberg.com', url: 'https://blog.miguelgrinberg.com/feed', category: 'Tech' },
    { id: 'keygensh', title: 'keygen.sh', url: 'https://keygen.sh/blog/feed.xml', category: 'Tech' },
    { id: 'mjg59', title: 'mjg59.dreamwidth.org', url: 'https://mjg59.dreamwidth.org/data/rss', category: 'Tech' },
    { id: 'computerrip', title: 'computer.rip', url: 'https://computer.rip/rss.xml', category: 'Tech' },
    { id: 'tedunangst', title: 'tedunangst.com', url: 'https://www.tedunangst.com/flak/rss', category: 'Tech' },
];
export class RSSClient {
    parser;
    feeds;
    feedCache = new Map();
    cacheTimeout = 5 * 60 * 1000; // 5 minutes
    constructor(feeds) {
        this.parser = new Parser({
            timeout: 10000,
            headers: {
                'User-Agent': 'RSS-MCP-Server/1.0',
            },
        });
        this.feeds = feeds || DEFAULT_FEEDS;
    }
    /**
     * Get all configured feeds
     */
    getFeeds() {
        return this.feeds;
    }
    /**
     * Parse a single feed
     */
    async parseFeed(feedConfig) {
        try {
            // Check cache first
            const cached = this.feedCache.get(feedConfig.url);
            if (cached) {
                return cached;
            }
            const feed = await this.parser.parseURL(feedConfig.url);
            // Cache the result
            this.feedCache.set(feedConfig.url, feed);
            // Set timeout to clear cache
            setTimeout(() => {
                this.feedCache.delete(feedConfig.url);
            }, this.cacheTimeout);
            return feed;
        }
        catch (error) {
            console.error(`Failed to parse feed ${feedConfig.url}:`, error);
            return null;
        }
    }
    /**
     * Get all articles from all feeds
     */
    async getAllArticles(options = {}) {
        const articles = [];
        const limit = options.limit || 100;
        // Parse all feeds in parallel
        const results = await Promise.all(this.feeds.map(feed => this.parseFeed(feed)));
        for (let i = 0; i < this.feeds.length; i++) {
            const feed = this.feeds[i];
            const parsed = results[i];
            if (!parsed)
                continue;
            for (const item of parsed.items || []) {
                const article = {
                    id: item.guid || item.link || `${feed.id}-${articles.length}`,
                    title: item.title || 'Untitled',
                    content: item.content || item['content:encoded'] || item.summary || '',
                    summary: item.summary || item.contentSnippet || '',
                    link: item.link || '',
                    author: item.creator || item.author,
                    published: item.pubDate ? new Date(item.pubDate) : new Date(),
                    feedId: feed.id,
                    feedTitle: feed.title,
                };
                articles.push(article);
            }
        }
        // Sort by date, newest first
        articles.sort((a, b) => b.published.getTime() - a.published.getTime());
        return articles.slice(0, limit);
    }
    /**
     * Get articles from a specific feed
     */
    async getFeedArticles(feedId, options = {}) {
        const feed = this.feeds.find(f => f.id === feedId);
        if (!feed) {
            return [];
        }
        const parsed = await this.parseFeed(feed);
        if (!parsed) {
            return [];
        }
        const limit = options.limit || 50;
        const articles = [];
        for (const item of parsed.items || []) {
            const article = {
                id: item.guid || item.link || `${feed.id}-${articles.length}`,
                title: item.title || 'Untitled',
                content: item.content || item['content:encoded'] || item.summary || '',
                summary: item.summary || item.contentSnippet || '',
                link: item.link || '',
                author: item.creator || item.author,
                published: item.pubDate ? new Date(item.pubDate) : new Date(),
                feedId: feed.id,
                feedTitle: feed.title,
            };
            articles.push(article);
        }
        return articles.slice(0, limit);
    }
    /**
     * Search articles by query
     */
    async searchArticles(query, options = {}) {
        const articles = await this.getAllArticles({ limit: 500 }); // Get more for search
        const limit = options.limit || 20;
        const lowerQuery = query.toLowerCase();
        const filtered = articles.filter(article => article.title.toLowerCase().includes(lowerQuery) ||
            article.summary.toLowerCase().includes(lowerQuery) ||
            article.content.toLowerCase().includes(lowerQuery));
        return filtered.slice(0, limit);
    }
    /**
     * Get a specific article by ID
     */
    async getArticle(articleId) {
        const articles = await this.getAllArticles({ limit: 1000 });
        return articles.find(a => a.id === articleId) || null;
    }
    /**
     * Get recent articles
     */
    async getRecentArticles(options = {}) {
        const limit = options.limit || 50;
        if (options.feedId) {
            return this.getFeedArticles(options.feedId, { limit });
        }
        return this.getAllArticles({ limit });
    }
    /**
     * Refresh all feeds (clear cache)
     */
    async refreshFeeds() {
        this.feedCache.clear();
    }
    /**
     * Get categories from feeds
     */
    getCategories() {
        const categories = new Set();
        for (const feed of this.feeds) {
            if (feed.category) {
                categories.add(feed.category);
            }
        }
        return Array.from(categories);
    }
    /**
     * Test connection - returns true if at least one feed works
     */
    async testConnection() {
        try {
            const feed = this.feeds[0];
            const parsed = await this.parseFeed(feed);
            return parsed !== null;
        }
        catch {
            return false;
        }
    }
    /**
     * Extract keywords from articles (simple frequency-based)
     */
    extractKeywords(articles, limit = 10) {
        const stopWords = new Set([
            'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
            'of', 'with', 'by', 'from', 'is', 'are', 'was', 'were', 'be', 'been',
            'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would',
            'could', 'should', 'may', 'might', 'must', 'shall', 'can', 'need',
            'this', 'that', 'these', 'those', 'i', 'you', 'he', 'she', 'it', 'we',
            'they', 'what', 'which', 'who', 'whom', 'when', 'where', 'why', 'how',
            'all', 'each', 'every', 'both', 'few', 'more', 'most', 'other', 'some',
            'such', 'no', 'nor', 'not', 'only', 'own', 'same', 'so', 'than', 'too',
            'very', 'just', 'also', 'now', 'here', 'there', 'then', 'once', 'if',
            'as', 'because', 'until', 'while', 'about', 'against', 'between',
            'into', 'through', 'during', 'before', 'after', 'above', 'below',
            'up', 'down', 'out', 'off', 'over', 'under', 'again', 'further',
            'https', 'http', 'com', 'org', 'net', 'www', 'html', 'htm', 'rss',
            'its', 'their', 'your', 'my', 'his', 'her', 'our', 'them', 'him',
            'me', 'us', 'one', 'two', 'three', 'four', 'five', 'first', 'new',
            'old', 'good', 'bad', 'great', 'little', 'big', 'small', 'large',
            'many', 'much', 'lot', 'even', 'well', 'back', 'way', 'day', 'time',
            'year', 'years', 'make', 'made', 'take', 'took', 'see', 'saw', 'come',
            'came', 'go', 'went', 'know', 'knew', 'think', 'thought', 'want',
            'wanted', 'use', 'used', 'find', 'found', 'give', 'gave', 'tell',
            'told', 'say', 'said', 'get', 'got', 'let', 'put', 'set', 'keep',
            'kept', 'begin', 'began', 'seem', 'seemed', 'leave', 'left', 'call',
            'called', 'try', 'tried', 'ask', 'asked', 'work', 'worked', 'live',
            'lived', 'believe', 'believed', 'hold', 'held', 'bring', 'brought',
            'happen', 'happened', 'write', 'wrote', 'provide', 'provided', 'sit',
            'sat', 'stand', 'stood', 'lose', 'lost', 'pay', 'paid', 'meet', 'met',
            'include', 'included', 'continue', 'continued', 'set', 'learn', 'learned',
            'change', 'changed', 'lead', 'led', 'understand', 'understood', 'watch',
            'followed', 'stop', 'stopped', 'create', 'created', 'speak', 'spoke',
            'read', 'allow', 'allowed', 'add', 'added', 'spend', 'spent', 'grow',
            'grew', 'open', 'opened', 'walk', 'walked', 'win', 'won', 'offer',
            'remember', 'remembered', 'consider', 'considered', 'appear', 'appeared',
            'buy', 'bought', 'wait', 'waited', 'serve', 'served', 'die', 'died',
            'send', 'sent', 'expect', 'expected', 'build', 'built', 'stay', 'stayed',
            'fall', 'fell', 'cut', 'reach', 'reached', 'kill', 'killed', 'remain',
            'suggest', 'suggested', 'raise', 'raised', 'pass', 'passed', 'sell',
            'sold', 'require', 'required', 'report', 'reported', 'decide', 'decided',
            'pull', 'pulled', 've', 're', 'll', 'don', 'doesn', 'didn', 'isn',
            'aren', 'wasn', 'weren', 'hasn', 'haven', 'hadn', 'won', 'wouldn',
            'couldn', 'shouldn', 'mustn', 'mightn', 'needn', 'ain', 'etc', 'eg',
            'ie', 'via', 'according', 'however', 'therefore', 'since', 'actually',
            'blockquote', 'span', 'class', 'href', 'src', 'alt', 'title', 'div',
            'p', 'br', 'strong', 'em', 'img', 'a', 'ul', 'ol', 'li', 'h1', 'h2',
            'h3', 'h4', 'h5', 'h6', 'pre', 'code', 'script', 'style', 'html',
            'body', 'head', 'link', 'meta', 'id', 'name', 'content', 'type',
            'value', 'placeholder', 'button', 'input', 'textarea', 'select',
            'option', 'form', 'label', 'table', 'tr', 'td', 'th', 'thead', 'tbody',
        ]);
        const wordCount = new Map();
        for (const article of articles) {
            const text = (article.title + ' ' + article.summary).toLowerCase();
            const words = text.replace(/[^\w\s]/g, '').split(/\s+/);
            for (const word of words) {
                if (word.length > 2 && !stopWords.has(word) && !/^\d+$/.test(word)) {
                    wordCount.set(word, (wordCount.get(word) || 0) + 1);
                }
            }
        }
        return Array.from(wordCount.entries())
            .map(([keyword, count]) => ({ keyword, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, limit);
    }
    /**
     * Get trending topics from recent articles
     */
    async getTrends(options = {}) {
        const days = options.days || 7;
        const limit = options.limit || 10;
        const since = Date.now() - (days * 24 * 60 * 60 * 1000);
        const articles = await this.getAllArticles({ limit: 500 });
        const recentArticles = articles.filter(a => a.published.getTime() > since);
        const keywords = this.extractKeywords(recentArticles, limit);
        return {
            keywords,
            article_count: recentArticles.length,
            period_days: days,
        };
    }
    /**
     * Generate a simple summary of an article (extractive summarization)
     */
    generateSummary(article, maxLength = 200) {
        const text = article.content || article.summary;
        if (!text)
            return '';
        // Simple extractive summarization - take first few sentences
        const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
        let summary = '';
        for (const sentence of sentences) {
            if (summary.length + sentence.trim().length > maxLength)
                break;
            summary += sentence.trim() + '. ';
        }
        return summary.trim() || text.substring(0, maxLength) + '...';
    }
    /**
     * Get articles by date range
     */
    async getArticlesByDateRange(options = {}) {
        const articles = await this.getAllArticles({ limit: 1000 });
        let filtered = articles;
        if (options.dateFrom) {
            filtered = filtered.filter(a => a.published >= options.dateFrom);
        }
        if (options.dateTo) {
            filtered = filtered.filter(a => a.published <= options.dateTo);
        }
        return filtered.slice(0, options.limit || 100);
    }
}
/**
 * Create RSS client from environment or default feeds
 */
export function createRSSClient() {
    // In the future, feeds could be configured via environment variable
    // For now, use the default feeds
    return new RSSClient();
}
//# sourceMappingURL=rss.js.map