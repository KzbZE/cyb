import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { PrismaService } from '../common/prisma.service';
import { RssConnectorService } from './connectors/rss-connector.service';
import { Source } from '@prisma/client';

@Injectable()
export class IngestionService {
  private readonly logger = new Logger(IngestionService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly rssConnector: RssConnectorService,
    @InjectQueue('ingestion') private readonly ingestionQueue: Queue,
  ) {}

  /**
   * Trigger ingestion for all enabled sources
   */
  async ingestAll(): Promise<void> {
    this.logger.log('Starting ingestion for all sources');

    const sources = await this.prisma.source.findMany({
      where: { enabled: true },
    });

    if (sources.length === 0) {
      this.logger.warn('No enabled sources found');
      return;
    }

    // Queue all sources for processing
    for (const source of sources) {
      await this.ingestionQueue.add('ingest-source', {
        sourceId: source.id,
      });
    }

    this.logger.log(`Queued ${sources.length} sources for ingestion`);
  }

  /**
   * Ingest a single source
   */
  async ingestSource(sourceId: string): Promise<void> {
    const source = await this.prisma.source.findUnique({
      where: { id: sourceId },
    });

    if (!source) {
      throw new Error(`Source not found: ${sourceId}`);
    }

    if (!source.enabled) {
      this.logger.log(`Source ${source.name} is disabled, skipping`);
      return;
    }

    this.logger.log(`Ingesting source: ${source.name}`);

    try {
      let itemsCreated = 0;
      let itemsSkipped = 0;

      // Fetch items based on source type
      if (source.type === 'RSS') {
        const rawItems = await this.rssConnector.fetchFeed(source.url);

        // Process each item
        for (const rawItem of rawItems) {
          const existing = await this.prisma.item.findUnique({
            where: { contentHash: rawItem.contentHash },
          });

          if (existing) {
            itemsSkipped++;
            continue;
          }

          // Create new item (scoring will be done in processor)
          await this.prisma.item.create({
            data: {
              title: rawItem.title,
              description: rawItem.description || null,
              content: rawItem.content || null,
              url: rawItem.url || null,
              publishedAt: rawItem.publishedAt,
              contentHash: rawItem.contentHash,
              sourceId: source.id,
              score: 0, // Will be scored later
              status: 'UNREAD',
            },
          });

          itemsCreated++;
        }
      }

      // Update source metadata
      await this.prisma.source.update({
        where: { id: source.id },
        data: {
          lastFetchAt: new Date(),
          lastError: null,
        },
      });

      this.logger.log(
        `Ingestion complete for ${source.name}: ${itemsCreated} created, ${itemsSkipped} skipped`,
      );
    } catch (error) {
      this.logger.error(`Error ingesting source ${source.name}:`, error.message);

      // Update source with error
      await this.prisma.source.update({
        where: { id: source.id },
        data: {
          lastError: error.message,
        },
      });

      throw error;
    }
  }

  /**
   * Get ingestion statistics
   */
  async getStats() {
    const sources = await this.prisma.source.count();
    const enabledSources = await this.prisma.source.count({
      where: { enabled: true },
    });
    const totalItems = await this.prisma.item.count();
    const itemsToday = await this.prisma.item.count({
      where: {
        fetchedAt: {
          gte: new Date(new Date().setHours(0, 0, 0, 0)),
        },
      },
    });

    return {
      sources,
      enabledSources,
      totalItems,
      itemsToday,
    };
  }
}
