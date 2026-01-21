import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';

/**
 * Keywords and their weight for scoring
 */
const CRITICAL_KEYWORDS = {
  // Exploitation status (highest priority)
  'actively exploited': 40,
  'zero-day': 35,
  'in the wild': 30,
  '0day': 35,

  // Vulnerability types (high priority)
  'remote code execution': 25,
  'rce': 25,
  'privilege escalation': 20,
  'authentication bypass': 20,
  'sql injection': 18,
  'command injection': 22,

  // Severity indicators
  'critical': 15,
  'critical vulnerability': 18,
  'severe': 12,
  'emergency': 15,
  'urgent': 12,

  // Threat types
  'ransomware': 20,
  'backdoor': 18,
  'malware': 15,
  'trojan': 15,
  'rootkit': 18,

  // Attack types
  'phishing': 10,
  'breach': 15,
  'data leak': 12,
  'compromise': 13,

  // Vendors (Microsoft focus)
  'microsoft': 8,
  'windows': 8,
  'exchange': 10,
  'outlook': 10,
  'defender': 8,
  'azure': 8,
  'office 365': 10,
  'sharepoint': 8,
};

@Injectable()
export class ScoringService {
  private readonly logger = new Logger(ScoringService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Calculate score for an item based on keywords and metadata
   */
  async scoreItem(itemId: string): Promise<number> {
    const item = await this.prisma.item.findUnique({
      where: { id: itemId },
    });

    if (!item) {
      throw new Error(`Item not found: ${itemId}`);
    }

    let score = 0;

    // Combine text for analysis
    const text = [
      item.title,
      item.description || '',
      item.content || '',
    ].join(' ').toLowerCase();

    // Check for critical keywords
    for (const [keyword, weight] of Object.entries(CRITICAL_KEYWORDS)) {
      if (text.includes(keyword.toLowerCase())) {
        score += weight;
        this.logger.debug(`Keyword "${keyword}" found, adding ${weight} points`);
      }
    }

    // Bonus for CVE metadata
    if (item.metadata && typeof item.metadata === 'object') {
      const metadata: any = item.metadata;

      // CVE score bonus
      if (metadata.cvssScore) {
        const cvssScore = parseFloat(metadata.cvssScore);
        if (cvssScore >= 9.0) {
          score += 25;
        } else if (cvssScore >= 7.0) {
          score += 15;
        } else if (cvssScore >= 5.0) {
          score += 8;
        }
      }

      // Actively exploited bonus
      if (metadata.exploited === true || metadata.exploitAvailable === true) {
        score += 30;
      }

      // Vendor bonus (Microsoft)
      if (metadata.vendor?.toLowerCase().includes('microsoft')) {
        score += 10;
      }
    }

    // Cap score at 100
    score = Math.min(score, 100);

    // Update item with score
    await this.prisma.item.update({
      where: { id: itemId },
      data: { score },
    });

    this.logger.log(`Item "${item.title}" scored: ${score}`);

    return score;
  }

  /**
   * Re-score all items
   */
  async rescoreAll(): Promise<{ total: number; updated: number }> {
    this.logger.log('Re-scoring all items');

    const items = await this.prisma.item.findMany({
      select: { id: true },
    });

    let updated = 0;
    for (const item of items) {
      try {
        await this.scoreItem(item.id);
        updated++;
      } catch (error) {
        this.logger.error(`Error scoring item ${item.id}:`, error.message);
      }
    }

    this.logger.log(`Re-scored ${updated}/${items.length} items`);

    return { total: items.length, updated };
  }

  /**
   * Get score distribution
   */
  async getScoreDistribution() {
    const items = await this.prisma.item.findMany({
      select: { score: true },
    });

    const distribution = {
      critical: items.filter((i) => i.score >= 80).length,
      high: items.filter((i) => i.score >= 60 && i.score < 80).length,
      medium: items.filter((i) => i.score >= 30 && i.score < 60).length,
      low: items.filter((i) => i.score < 30).length,
    };

    return distribution;
  }
}
