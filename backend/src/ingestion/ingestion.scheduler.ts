import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { IngestionService } from './ingestion.service';

@Injectable()
export class IngestionScheduler {
  private readonly logger = new Logger(IngestionScheduler.name);

  constructor(private readonly ingestionService: IngestionService) {}

  /**
   * Scheduled ingestion every 15 minutes
   * Can be customized via INGESTION_SCHEDULE_CRON env var
   */
  @Cron(process.env.INGESTION_SCHEDULE_CRON || CronExpression.EVERY_10_MINUTES)
  async handleScheduledIngestion() {
    this.logger.log('🕐 Starting scheduled ingestion');

    try {
      await this.ingestionService.ingestAll();

      const stats = await this.ingestionService.getStats();
      this.logger.log(
        `✅ Scheduled ingestion completed. Stats: ${JSON.stringify(stats)}`,
      );
    } catch (error) {
      this.logger.error('❌ Scheduled ingestion failed:', error);
    }
  }
}
