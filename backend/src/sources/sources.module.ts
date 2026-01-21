import { Module } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { SourcesService } from './sources.service';
import { SourcesController } from './sources.controller';

@Module({
  controllers: [SourcesController],
  providers: [PrismaService, SourcesService],
  exports: [SourcesService],
})
export class SourcesModule {}
