import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { QueryItemsDto } from './dto/query-items.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class ItemsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Get paginated items with filters
   */
  async findAll(query: QueryItemsDto) {
    const {
      page = 1,
      limit = 20,
      search,
      sourceId,
      minScore,
      maxScore,
      status,
      tag,
      sortBy = 'publishedAt',
      sortOrder = 'desc',
    } = query;

    const skip = (page - 1) * limit;

    // Build where clause
    const where: Prisma.ItemWhereInput = {};

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (sourceId) {
      where.sourceId = sourceId;
    }

    if (minScore !== undefined || maxScore !== undefined) {
      where.score = {};
      if (minScore !== undefined) where.score.gte = minScore;
      if (maxScore !== undefined) where.score.lte = maxScore;
    }

    if (status) {
      where.status = status;
    }

    if (tag) {
      where.tags = {
        some: {
          tag: {
            name: { equals: tag, mode: 'insensitive' },
          },
        },
      };
    }

    // Execute queries in parallel
    const [items, total] = await Promise.all([
      this.prisma.item.findMany({
        where,
        include: {
          source: {
            select: {
              id: true,
              name: true,
              type: true,
            },
          },
          tags: {
            include: {
              tag: true,
            },
          },
        },
        orderBy: {
          [sortBy]: sortOrder,
        },
        skip,
        take: limit,
      }),
      this.prisma.item.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      data: items.map((item) => ({
        ...item,
        tags: item.tags.map((t) => t.tag),
      })),
      meta: {
        page,
        limit,
        total,
        totalPages,
        hasMore: page < totalPages,
      },
    };
  }

  /**
   * Get single item by ID
   */
  async findOne(id: string) {
    const item = await this.prisma.item.findUnique({
      where: { id },
      include: {
        source: true,
        tags: {
          include: {
            tag: true,
          },
        },
      },
    });

    if (!item) {
      throw new NotFoundException(`Item with ID ${id} not found`);
    }

    return {
      ...item,
      tags: item.tags.map((t) => t.tag),
    };
  }

  /**
   * Update item status
   */
  async updateStatus(id: string, status: string) {
    return this.prisma.item.update({
      where: { id },
      data: { status: status as any },
    });
  }

  /**
   * Mark item as read for a user
   */
  async markAsRead(itemId: string, userId: string) {
    // Check if already marked
    const existing = await this.prisma.userReadItem.findUnique({
      where: {
        userId_itemId: {
          userId,
          itemId,
        },
      },
    });

    if (existing) {
      return existing;
    }

    return this.prisma.userReadItem.create({
      data: {
        userId,
        itemId,
      },
    });
  }

  /**
   * Get stats
   */
  async getStats() {
    const [total, unread, critical, today] = await Promise.all([
      this.prisma.item.count(),
      this.prisma.item.count({ where: { status: 'UNREAD' } }),
      this.prisma.item.count({ where: { score: { gte: 80 } } }),
      this.prisma.item.count({
        where: {
          publishedAt: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
          },
        },
      }),
    ]);

    return {
      total,
      unread,
      critical,
      today,
    };
  }

  /**
   * Delete item
   */
  async remove(id: string) {
    return this.prisma.item.delete({
      where: { id },
    });
  }
}
