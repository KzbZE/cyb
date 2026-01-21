import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { PrismaService } from '../common/prisma.service';
import { IngestionService } from './ingestion.service';
import { RssConnectorService } from './connectors/rss-connector.service';
import { IngestionProcessor } from './ingestion.processor';
import { IngestionScheduler } from './ingestion.scheduler';
import { ScoringModule } from '../scoring/scoring.module';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'ingestion',
    }),
    ScoringModule,
  ],
  providers: [
    PrismaService,
    IngestionService,
    RssConnectorService,
    IngestionProcessor,
    IngestionScheduler,
  ],
  exports: [IngestionService],
})
export class IngestionModule {}
