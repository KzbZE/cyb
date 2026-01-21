import { Module } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { ScoringService } from './scoring.service';

@Module({
  providers: [PrismaService, ScoringService],
  exports: [ScoringService],
})
export class ScoringModule {}
