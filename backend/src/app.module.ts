import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { BullModule } from '@nestjs/bullmq';
import { PrismaService } from './common/prisma.service';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { SourcesModule } from './sources/sources.module';
import { ItemsModule } from './items/items.module';
import { IngestionModule } from './ingestion/ingestion.module';
import { ScoringModule } from './scoring/scoring.module';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // Scheduling (cron jobs)
    ScheduleModule.forRoot(),

    // Bull queues for async processing
    BullModule.forRoot({
      connection: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT) || 6379,
      },
    }),

    // Feature modules
    AuthModule,
    UsersModule,
    SourcesModule,
    ItemsModule,
    IngestionModule,
    ScoringModule,
  ],
  providers: [PrismaService],
  exports: [PrismaService],
})
export class AppModule {}
