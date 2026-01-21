import { Injectable, Logger } from '@nestjs/common';
import Parser from 'rss-parser';
import { createHash } from 'crypto';

export interface RawFeedItem {
  title: string;
  description?: string;
  content?: string;
  url?: string;
  publishedAt: Date;
  contentHash: string;
}

@Injectable()
export class RssConnectorService {
  private readonly logger = new Logger(RssConnectorService.name);
  private readonly parser: Parser;

  constructor() {
    this.parser = new Parser({
      timeout: 10000,
      headers: {
        'User-Agent': 'CyberAggregationPlatform/1.0',
      },
    });
  }

  /**
   * Fetch and parse RSS feed
   */
  async fetchFeed(feedUrl: string): Promise<RawFeedItem[]> {
    try {
      this.logger.log(`Fetching RSS feed: ${feedUrl}`);
      const feed = await this.parser.parseURL(feedUrl);

      if (!feed.items || feed.items.length === 0) {
        this.logger.warn(`No items found in feed: ${feedUrl}`);
        return [];
      }

      const items = feed.items.map((item) => this.parseItem(item));
      this.logger.log(`Fetched ${items.length} items from ${feedUrl}`);

      return items;
    } catch (error) {
      this.logger.error(`Error fetching RSS feed ${feedUrl}:`, error.message);
      throw error;
    }
  }

  /**
   * Parse a single RSS item
   */
  private parseItem(item: any): RawFeedItem {
    const title = this.cleanText(item.title || 'No title');
    const description = this.cleanText(item.contentSnippet || item.description || '');
    const content = this.cleanText(item.content || item['content:encoded'] || '');
    const url = item.link || item.guid;

    // Parse published date
    let publishedAt: Date;
    if (item.pubDate) {
      publishedAt = new Date(item.pubDate);
    } else if (item.isoDate) {
      publishedAt = new Date(item.isoDate);
    } else {
      publishedAt = new Date();
    }

    // Generate content hash for deduplication
    const contentHash = this.generateContentHash(title, url || '');

    return {
      title,
      description,
      content,
      url,
      publishedAt,
      contentHash,
    };
  }

  /**
   * Clean HTML and whitespace from text
   */
  private cleanText(text: string): string {
    if (!text) return '';

    return text
      .replace(/<[^>]*>/g, '') // Remove HTML tags
      .replace(/\s+/g, ' ') // Normalize whitespace
      .trim();
  }

  /**
   * Generate SHA256 hash for deduplication
   */
  private generateContentHash(title: string, url: string): string {
    const content = `${title}|${url}`.toLowerCase().trim();
    return createHash('sha256').update(content).digest('hex');
  }
}
