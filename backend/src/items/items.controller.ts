import {
  Controller,
  Get,
  Query,
  Param,
  Patch,
  Body,
  Delete,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ItemsService } from './items.service';
import { QueryItemsDto } from './dto/query-items.dto';

@ApiTags('items')
@Controller('items')
export class ItemsController {
  constructor(private readonly itemsService: ItemsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all items with pagination and filters' })
  @ApiResponse({ status: 200, description: 'Items retrieved successfully' })
  findAll(@Query() query: QueryItemsDto) {
    return this.itemsService.findAll(query);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get items statistics' })
  @ApiResponse({ status: 200, description: 'Statistics retrieved successfully' })
  getStats() {
    return this.itemsService.getStats();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get single item by ID' })
  @ApiResponse({ status: 200, description: 'Item retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Item not found' })
  findOne(@Param('id') id: string) {
    return this.itemsService.findOne(id);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Update item status' })
  @ApiResponse({ status: 200, description: 'Status updated successfully' })
  updateStatus(
    @Param('id') id: string,
    @Body('status') status: string,
  ) {
    return this.itemsService.updateStatus(id, status);
  }

  @Patch(':id/read')
  @ApiOperation({ summary: 'Mark item as read' })
  @ApiResponse({ status: 200, description: 'Item marked as read' })
  markAsRead(
    @Param('id') id: string,
    @Body('userId') userId: string,
  ) {
    return this.itemsService.markAsRead(id, userId);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete item' })
  @ApiResponse({ status: 204, description: 'Item deleted successfully' })
  remove(@Param('id') id: string) {
    return this.itemsService.remove(id);
  }
}
