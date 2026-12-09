// Reputable RSS feed sources for The Aastha Times
// Edit this file to add/remove/modify feed sources

export const SOURCES = [
  // Technology
  { key: 'ai', label: 'Artificial Intelligence & Technology', url: 'https://www.theverge.com/rss/index.xml' },
  { key: 'ai', label: 'Artificial Intelligence & Technology', url: 'https://www.techcrunch.com/feed/' },
  { key: 'ai', label: 'Artificial Intelligence & Technology', url: 'https://www.theverge.com/rss/ai-artificial-intelligence.xml' },

  // Global Markets & Economy
  { key: 'markets', label: 'Global Markets & Economy', url: 'https://www.reuters.com/business/finance/rss' },
  { key: 'markets', label: 'Global Markets & Economy', url: 'https://www.bloomberg.com/feed/markets' },
  { key: 'markets', label: 'Global Markets & Economy', url: 'https://feeds.a.dj.com/rss/RSSMarketsMain.xml' },
  { key: 'markets', label: 'Global Markets & Economy', url: 'https://www.ft.com/rss/markets' },

  // Geopolitics
  { key: 'macro', label: 'Geopolitics', url: 'https://www.reuters.com/world/rss' },
  { key: 'macro', label: 'Geopolitics', url: 'https://www.bbc.co.uk/news/world/rss.xml' },
  { key: 'macro', label: 'Geopolitics', url: 'https://www.aljazeera.com/xml/rss/all.xml' },
  { key: 'macro', label: 'Geopolitics', url: 'https://www.theguardian.com/world/rss' },
  { key: 'macro', label: 'Geopolitics', url: 'https://www.npr.org/rss/rss.php?id=1004' },

  // Indian Business & Finance
  { key: 'india', label: 'Indian Business & Finance', url: 'https://economictimes.indiatimes.com/markets/rssfeeds/1977021501.cms' },
  { key: 'india', label: 'Indian Business & Finance', url: 'https://www.livemint.com/rss/markets' },
  { key: 'india', label: 'Indian Business & Finance', url: 'https://www.thehindubusinessline.com/news/economy/feeder/default.rss' },
  { key: 'india', label: 'Indian Business & Finance', url: 'https://www.mintindia.com/rss/markets' },

  // Startups & Venture Capital
  { key: 'startups', label: 'Startups & Venture Capital', url: 'https://techcrunch.com/startups/feed/' },
  { key: 'startups', label: 'Startups & Venture Capital', url: 'https://news.ycombinator.com/rss' },

  // Personal Finance
  { key: 'personal-finance', label: 'Personal Wealth & Investing', url: 'https://www.reuters.com/business/personal-finance/rss' },
  { key: 'personal-finance', label: 'Personal Wealth & Investing', url: 'https://www.npr.org/rss/rss.php?id=1019' },
]

// Fetch configuration
export const FETCH_CONFIG = {
  intervalMs: 5 * 60 * 1000, // 5 minutes
  maxArticlesPerFeed: 12,
  maxTotalArticles: 200,
  requestTimeoutMs: 10 * 1000, // per-feed network timeout
}