import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePageDto } from './dto/create-page.dto';
import { UpdatePageDto } from './dto/update-page.dto';
import { jsonStringify, jsonParse } from '../common/json.utils';

@Injectable()
export class PagesService {
  constructor(private prisma: PrismaService) {}

  async findAllByPortfolio(portfolioId: string, userId: string) {
    // Verify ownership
    await this.verifyPortfolioOwnership(portfolioId, userId);

    return this.prisma.page.findMany({
      where: { portfolioId },
      include: {
        _count: { select: { blocks: true } },
      },
      orderBy: { orderIndex: 'asc' },
    });
  }

  async findOne(id: string, userId: string) {
    const page = await this.prisma.page.findUnique({
      where: { id },
      include: {
        blocks: { orderBy: { orderIndex: 'asc' } },
        portfolio: { select: { userId: true, title: true } },
      },
    });

    if (!page) {
      throw new NotFoundException('Page not found');
    }

    if (page.portfolio.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return {
      ...page,
      seoMetadata: jsonParse(page.seoMetadata),
      blocks: page.blocks.map(b => ({
        ...b,
        content: jsonParse(b.content),
        styleOverrides: jsonParse(b.styleOverrides),
      })),
    };
  }

  async create(portfolioId: string, userId: string, dto: CreatePageDto) {
    await this.verifyPortfolioOwnership(portfolioId, userId);

    // Get next order index
    const lastPage = await this.prisma.page.findFirst({
      where: { portfolioId },
      orderBy: { orderIndex: 'desc' },
    });

    const slug = dto.slug || dto.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

    return this.prisma.page.create({
      data: {
        portfolioId,
        title: dto.title,
        slug,
        orderIndex: (lastPage?.orderIndex ?? -1) + 1,
        seoMetadata: jsonStringify(dto.seoMetadata || {}),
      },
    });
  }

  async update(id: string, userId: string, dto: UpdatePageDto) {
    const page = await this.prisma.page.findUnique({
      where: { id },
      include: { portfolio: { select: { userId: true } } },
    });

    if (!page) throw new NotFoundException('Page not found');
    if (page.portfolio.userId !== userId) throw new ForbiddenException('Access denied');

    const updateData: any = { ...dto };
    if (updateData.seoMetadata) updateData.seoMetadata = jsonStringify(updateData.seoMetadata);
    return this.prisma.page.update({
      where: { id },
      data: updateData,
    });
  }

  async remove(id: string, userId: string) {
    const page = await this.prisma.page.findUnique({
      where: { id },
      include: { portfolio: { select: { userId: true } } },
    });

    if (!page) throw new NotFoundException('Page not found');
    if (page.portfolio.userId !== userId) throw new ForbiddenException('Access denied');

    await this.prisma.page.delete({ where: { id } });
    return { message: 'Page deleted' };
  }

  async reorder(portfolioId: string, userId: string, pageIds: string[]) {
    await this.verifyPortfolioOwnership(portfolioId, userId);

    const updates = pageIds.map((id, index) =>
      this.prisma.page.update({
        where: { id },
        data: { orderIndex: index },
      }),
    );

    await this.prisma.$transaction(updates);
    return { message: 'Pages reordered' };
  }

  private async verifyPortfolioOwnership(portfolioId: string, userId: string) {
    const portfolio = await this.prisma.portfolio.findUnique({
      where: { id: portfolioId },
      select: { userId: true },
    });

    if (!portfolio) throw new NotFoundException('Portfolio not found');
    if (portfolio.userId !== userId) throw new ForbiddenException('Access denied');
  }
}
