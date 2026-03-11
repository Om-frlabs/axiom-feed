// ============================================================
// Axiom Feed — TypeScript Type Definitions
// ============================================================

// --- User ---
export interface UserProfile {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  onboarded: boolean;
  selectedTopics: string[];
  createdAt: string;
}

// --- Source ---
export interface Source {
  id: string;
  url: string;
  name: string;
  faviconUrl: string | null;
  category: string | null;
  description: string | null;
  articleCount: number;
  lastFetched: string | null;
  fetchError: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface SourceWithSubscription extends Source {
  isSubscribed: boolean;
  subscriptionActive: boolean;
}

export interface SourceValidation {
  valid: boolean;
  name: string;
  description: string | null;
  articleCount: number;
  sampleArticles: ArticlePreview[];
  error?: string;
}

// --- Article ---
export interface Article {
  id: string;
  sourceId: string;
  url: string;
  title: string;
  description: string | null;
  content: string | null;
  author: string | null;
  imageUrl: string | null;
  tags: string[];
  publishedAt: string | null;
  wordCount: number | null;
  engagementScore: number;
  createdAt: string;
}

export interface ArticlePreview {
  title: string;
  description: string | null;
  url: string;
  publishedAt: string | null;
  author: string | null;
}

export interface ArticleWithSource extends Article {
  sourceName: string;
  sourceFaviconUrl: string | null;
  sourceCategory: string | null;
}

export interface FeedArticle extends ArticleWithSource {
  similarity: number;
  recencyScore: number;
  finalScore: number;
  isBookmarked: boolean;
  readTime: number; // minutes
  matchScore: number; // 0-100
}

export interface ArticleDetail extends ArticleWithSource {
  relatedArticles: FeedArticle[];
  isBookmarked: boolean;
  readTime: number;
  matchScore: number;
}

// --- Interaction ---
export type InteractionType =
  | 'open'
  | 'read_pct'
  | 'bookmark'
  | 'share'
  | 'upvote'
  | 'downvote'
  | 'skip';

export interface InteractionPayload {
  articleId: string;
  type: InteractionType;
  value?: number;
}

export const INTERACTION_WEIGHTS: Record<InteractionType, number> = {
  open: 1.0,
  read_pct: 2.0, // when >60%
  bookmark: 3.0,
  share: 2.5,
  upvote: 3.0,
  downvote: -3.0,
  skip: -0.5,
};

// --- Feed ---
export type FeedMode = 'foryou' | 'latest' | 'trending';

export interface FeedResponse {
  articles: FeedArticle[];
  nextCursor: string | null;
  total: number;
}

// --- Search ---
export interface SearchResult extends ArticleWithSource {
  semanticScore: number;
  textScore: number;
  combinedScore: number;
  matchScore: number;
  isBookmarked: boolean;
  readTime: number;
}

export interface SearchResponse {
  results: SearchResult[];
  total: number;
  query: string;
}

// --- Stats ---
export interface ReadingStats {
  articlesReadThisWeek: number;
  totalArticlesRead: number;
  avgReadTimeMinutes: number;
  topTopics: TopicStat[];
  readingStreak: number;
  topSources: SourceStat[];
  weeklyActivity: DayActivity[];
  interestDrift: InterestDrift[];
}

export interface TopicStat {
  topic: string;
  count: number;
  percentage: number;
}

export interface SourceStat {
  sourceId: string;
  sourceName: string;
  faviconUrl: string | null;
  count: number;
}

export interface DayActivity {
  date: string;
  count: number;
}

export interface InterestDrift {
  topic: string;
  previousWeight: number;
  currentWeight: number;
  change: number;
}

// --- Onboarding ---
export const ONBOARDING_TOPICS = [
  'Technology',
  'AI/ML',
  'Security',
  'Design',
  'Science',
  'Finance',
  'Startups',
  'Open Source',
  'Web Dev',
  'Mobile',
  'Cloud',
  'Crypto',
  'Politics',
  'Health',
  'Space',
  'Gaming',
  'Climate',
  'Business',
  'Philosophy',
  'Mathematics',
] as const;

export type OnboardingTopic = (typeof ONBOARDING_TOPICS)[number];

// --- Starter Sources ---
export const STARTER_SOURCES: Record<string, string[]> = {
  'AI/ML': [
    'https://arxiv.org/rss/cs.AI',
    'https://feeds.feedburner.com/blogspot/gJZg',
    'https://openai.com/blog/rss.xml',
  ],
  Technology: [
    'https://feeds.arstechnica.com/arstechnica/index',
    'https://www.wired.com/feed/rss',
    'https://feeds.feedburner.com/TechCrunch',
  ],
  Security: [
    'https://feeds.feedburner.com/TheHackersNews',
    'https://krebsonsecurity.com/feed/',
    'https://www.schneier.com/feed/atom/',
  ],
  'Web Dev': [
    'https://css-tricks.com/feed/',
    'https://www.smashingmagazine.com/feed/',
    'https://web.dev/feed.xml',
  ],
  Design: [
    'https://www.designboom.com/feed/',
    'https://feeds.feedburner.com/codrops/',
    'https://uxdesign.cc/feed',
  ],
  Science: [
    'https://www.sciencedaily.com/rss/all.xml',
    'https://feeds.nature.com/nature/rss/current',
    'https://www.newscientist.com/feed/home/',
  ],
  Finance: [
    'https://feeds.bloomberg.com/markets/news.rss',
    'https://www.ft.com/rss/home',
    'https://feeds.feedburner.com/CoinDesk',
  ],
  'Open Source': [
    'https://github.blog/feed/',
    'https://feeds.feedburner.com/GithubBlog',
    'https://www.theregister.com/software/open_source/headlines.atom',
  ],
  Startups: [
    'https://feeds.feedburner.com/TechCrunch',
    'https://hnrss.org/frontpage',
    'https://www.ycombinator.com/blog/rss/',
  ],
  Mobile: [
    'https://feeds.feedburner.com/xaborgs',
    'https://www.androidcentral.com/feed',
    'https://9to5mac.com/feed/',
  ],
  Cloud: [
    'https://aws.amazon.com/blogs/aws/feed/',
    'https://cloud.google.com/blog/rss',
    'https://azure.microsoft.com/en-us/blog/feed/',
  ],
  Crypto: [
    'https://feeds.feedburner.com/CoinDesk',
    'https://cointelegraph.com/rss',
    'https://decrypt.co/feed',
  ],
  Health: [
    'https://www.medicalnewstoday.com/rss',
    'https://www.who.int/feeds/entity/mediacentre/news/en/rss2.xml',
    'https://rss.nytimes.com/services/xml/rss/nyt/Health.xml',
  ],
  Space: [
    'https://www.nasa.gov/rss/dyn/breaking_news.rss',
    'https://spacenews.com/feed/',
    'https://www.space.com/feeds/all',
  ],
  Gaming: [
    'https://www.ign.com/articles?format=rss',
    'https://kotaku.com/rss',
    'https://www.polygon.com/rss/index.xml',
  ],
  Climate: [
    'https://www.carbonbrief.org/feed/',
    'https://climate.nasa.gov/news/rss.xml',
    'https://rss.nytimes.com/services/xml/rss/nyt/Climate.xml',
  ],
  Business: [
    'https://hbr.org/resources/rss',
    'https://feeds.bloomberg.com/bview/rss',
    'https://rss.nytimes.com/services/xml/rss/nyt/Business.xml',
  ],
  Politics: [
    'https://rss.nytimes.com/services/xml/rss/nyt/Politics.xml',
    'https://feeds.bbci.co.uk/news/politics/rss.xml',
    'https://www.politico.com/rss/politics08.xml',
  ],
  Philosophy: [
    'https://aeon.co/feed',
    'https://dailynous.com/feed/',
    'https://philosophynow.org/rss',
  ],
  Mathematics: [
    'https://arxiv.org/rss/math',
    'https://www.quantamagazine.org/feed/',
    'https://www.ams.org/rss/conm.rss',
  ],
};

// --- API ---
export interface ApiError {
  error: string;
  details?: string;
}

export interface PaginationParams {
  cursor?: string;
  limit?: number;
}
