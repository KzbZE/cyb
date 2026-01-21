import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { IngestionService } from './ingestion.service';
import { ScoringService } from '../scoring/scoring.service';
import { PrismaService } from '../common/prisma.service';

@Processor('ingestion')
export class IngestionProcessor extends WorkerHost {
  private readonly logger = new Logger(IngestionProcessor.name);

  constructor(
    private readonly ingestionService: IngestionService,
    private readonly scoringService: ScoringService,
    private readonly prisma: PrismaService,
  ) {
    super();
  }

  async process(job: Job<any>): Promise<any> {
    switch (job.name) {
      case 'ingest-source':
        return this.handleIngestSource(job);
      case 'score-items':
        return this.handleScoreItems(job);
      default:
        this.logger.warn(`Unknown job type: ${job.name}`);
    }
  }

  /**
   * Process single source ingestion
   */
  private async handleIngestSource(job: Job<{ sourceId: string }>) {
    const { sourceId } = job.data;
    this.logger.log(`Processing ingestion job for source: ${sourceId}`);

    try {
      await this.ingestionService.ingestSource(sourceId);

      // After ingestion, trigger scoring for unscored items from this source
      const unscoredItems = await this.prisma.item.findMany({
        where: {
          sourceId,
          score: 0,
        },
        select: { id: true },
      });

      if (unscoredItems.length > 0) {
        this.logger.log(`Found ${unscoredItems.length} items to score`);
        for (const item of unscoredItems) {
          await this.scoringService.scoreItem(item.id);
        }
      }

      return { success: true, itemsScored: unscoredItems.length };
    } catch (error) {
      this.logger.error(`Error processing ingestion job:`, error);
      throw error;
    }
  }

  /**
   * Bulk scoring job
   */
  private async handleScoreItems(job: Job<{ itemIds: string[] }>) {
    const { itemIds } = job.data;
    this.logger.log(`Scoring ${itemIds.length} items`);

    let scored = 0;
    for (const itemId of itemIds) {
      try {
        await this.scoringService.scoreItem(itemId);
        scored++;
      } catch (error) {
        this.logger.error(`Error scoring item ${itemId}:`, error.message);
      }
    }

    return { success: true, scored };
  }
}
