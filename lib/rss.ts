import Parser from 'rss-parser';
import * as cheerio from 'cheerio';

const parser = new Parser({
  timeout: 15000,
  headers: {
    'User-Agent': 'AxiomFeed/1.0 RSS Reader',
    Accept: 'application/rss+xml, application/xml, text/xml, application/atom+xml',
  },
  customFields: {
    item: [
      ['media:content', 'mediaContent'],
      ['media:thumbnail', 'mediaThumbnail'],
      ['content:encoded', 'contentEncoded'],
      ['dc:creator', 'dcCreator'],
    ],
  },
});

export interface ParsedFeedItem {
  title: string;
  description: string | null;
  content: string | null;
  url: string;
  author: string | null;
  publishedAt: Date | null;
  imageUrl: string | null;
  tags: string[];
}

export interface ParsedFeed {
  title: string;
  description: string | null;
  link: string | null;
  items: ParsedFeedItem[];
}

/**
 * Parse an RSS/Atom feed URL and return structured items
 */
export async function parseFeed(feedUrl: string): Promise<ParsedFeed> {
  const feed = await parser.parseURL(feedUrl);

  const items: ParsedFeedItem[] = feed.items.map((item) => {
    const itemAny = item as unknown as Record<string, unknown>;
    const imageUrl = extractImageUrl(itemAny);
    const tags = extractTags(itemAny);
    const content =
      (itemAny.contentEncoded as string) ||
      item.content ||
      item.summary ||
      null;

    return {
      title: item.title || 'Untitled',
      description: item.contentSnippet || item.summary || null,
      content: content ? stripHtml(content) : null,
      url: item.link || '',
      author:
        item.creator ||
        (itemAny.dcCreator as string) ||
        null,
      publishedAt: item.pubDate ? new Date(item.pubDate) : item.isoDate ? new Date(item.isoDate) : null,
      imageUrl,
      tags,
    };
  });

  return {
    title: feed.title || 'Unknown Feed',
    description: feed.description || null,
    link: feed.link || null,
    items: items.filter((item) => item.url),
  };
}

/**
 * Scrape full article content from a URL using cheerio
 */
export async function scrapeArticle(url: string): Promise<{
  content: string | null;
  imageUrl: string | null;
}> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (compatible; AxiomFeed/1.0; +https://axiomfeed.app)',
        Accept: 'text/html',
      },
    });
    clearTimeout(timeout);

    if (!response.ok) return { content: null, imageUrl: null };

    const html = await response.text();
    const $ = cheerio.load(html);

    // Remove scripts, styles, nav, footer, ads
    $('script, style, nav, footer, header, aside, .ad, .advertisement, .sidebar, .comments, noscript, iframe').remove();

    // Try to find main content
    let contentEl =
      $('article').first() ||
      $('[role="main"]').first() ||
      $('main').first() ||
      $('.post-content, .article-content, .entry-content, .content').first();

    let content = '';
    if (contentEl && contentEl.length > 0) {
      content = contentEl.text().trim();
    } else {
      // Fallback: use body text
      content = $('body').text().trim();
    }

    // Clean up whitespace
    content = content
      .replace(/\s+/g, ' ')
      .replace(/\n\s*\n/g, '\n\n')
      .trim();

    // Try to find OG image or first content image
    let imageUrl =
      $('meta[property="og:image"]').attr('content') ||
      $('meta[name="twitter:image"]').attr('content') ||
      $('article img').first().attr('src') ||
      null;

    return { content: content || null, imageUrl };
  } catch {
    return { content: null, imageUrl: null };
  }
}

/**
 * Validate an RSS feed URL - test fetch and return preview info
 */
export async function validateFeedUrl(url: string): Promise<{
  valid: boolean;
  name?: string;
  description?: string | null;
  itemCount?: number;
  sampleItems?: ParsedFeedItem[];
  error?: string;
}> {
  try {
    const feed = await parseFeed(url);
    return {
      valid: true,
      name: feed.title,
      description: feed.description,
      itemCount: feed.items.length,
      sampleItems: feed.items.slice(0, 3),
    };
  } catch (err) {
    return {
      valid: false,
      error: err instanceof Error ? err.message : 'Failed to parse feed',
    };
  }
}

// --- Helpers ---

function extractImageUrl(item: Record<string, unknown>): string | null {
  // Check media:content
  if (item.mediaContent) {
    const mc = item.mediaContent as Record<string, unknown>;
    if (mc.$ && (mc.$ as Record<string, string>).url) {
      return (mc.$ as Record<string, string>).url;
    }
  }
  // Check media:thumbnail
  if (item.mediaThumbnail) {
    const mt = item.mediaThumbnail as Record<string, unknown>;
    if (mt.$ && (mt.$ as Record<string, string>).url) {
      return (mt.$ as Record<string, string>).url;
    }
  }
  // Check enclosure
  if (item.enclosure) {
    const enc = item.enclosure as Record<string, string>;
    if (enc.url && enc.type && enc.type.startsWith('image/')) {
      return enc.url;
    }
  }
  // Try to extract from content
  if (item.content || item.contentEncoded) {
    const html = (item.content || item.contentEncoded) as string;
    const match = html.match(/<img[^>]+src=["']([^"']+)["']/);
    if (match) return match[1];
  }
  return null;
}

function extractTags(item: Record<string, unknown>): string[] {
  const tags: string[] = [];
  if (item.categories) {
    const cats = item.categories as string[];
    tags.push(...cats.map((c) => (typeof c === 'string' ? c : String(c))));
  }
  return tags.slice(0, 10);
}

function stripHtml(html: string): string {
  const $ = cheerio.load(html);
  return $.text().replace(/\s+/g, ' ').trim();
}

/**
 * Generate a URL hash for deduplication
 */
export function hashUrl(url: string): string {
  // Simple hash using Web Crypto-style approach
  let hash = 0;
  for (let i = 0; i < url.length; i++) {
    const char = url.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash).toString(36);
}

/**
 * Count words in text
 */
export function countWords(text: string): number {
  if (!text) return 0;
  return text
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0).length;
}
