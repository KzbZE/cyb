import { Module } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { ItemsService } from './items.service';
import { ItemsController } from './items.controller';

@Module({
  controllers: [ItemsController],
  providers: [PrismaService, ItemsService],
  exports: [ItemsService],
})
export class ItemsModule {}
