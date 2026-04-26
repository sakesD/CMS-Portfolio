import { Injectable, NotFoundException, ForbiddenException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePortfolioDto } from './dto/create-portfolio.dto';
import { UpdatePortfolioDto } from './dto/update-portfolio.dto';
import { jsonStringify, jsonParse } from '../common/json.utils';

@Injectable()
export class PortfoliosService {
  constructor(private prisma: PrismaService) {}

  async findAll(userId: string) {
    const portfolios = await this.prisma.portfolio.findMany({
      where: { userId },
      include: {
        pages: {
          select: { id: true, title: true, slug: true, orderIndex: true },
          orderBy: { orderIndex: 'asc' },
        },
        _count: { select: { pages: true } },
      },
      orderBy: { updatedAt: 'desc' },
    });
    return portfolios.map(p => ({ ...p, themeConfig: jsonParse(p.themeConfig) }));
  }

  async findOne(id: string, userId: string) {
    const portfolio = await this.prisma.portfolio.findUnique({
      where: { id },
      include: {
        pages: {
          include: {
            blocks: { orderBy: { orderIndex: 'asc' } },
          },
          orderBy: { orderIndex: 'asc' },
        },
      },
    });

    if (!portfolio) {
      throw new NotFoundException('Portfolio not found');
    }

    if (portfolio.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return {
      ...portfolio,
      themeConfig: jsonParse(portfolio.themeConfig),
      pages: portfolio.pages.map(page => ({
        ...page,
        seoMetadata: jsonParse(page.seoMetadata),
        blocks: page.blocks.map(block => ({
          ...block,
          content: jsonParse(block.content),
          styleOverrides: jsonParse(block.styleOverrides),
        })),
      })),
    };
  }

  async create(userId: string, dto: CreatePortfolioDto) {
    // Generate slug from title
    let slug = dto.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    // Check uniqueness
    const existing = await this.prisma.portfolio.findUnique({ where: { slug } });
    if (existing) {
      slug = `${slug}-${Date.now().toString(36)}`;
    }

    // Create portfolio with default home page
    const portfolio = await this.prisma.portfolio.create({
      data: {
        userId,
        title: dto.title,
        slug,
        themeConfig: jsonStringify(dto.themeConfig || {
          primaryColor: '#6366f1',
          fontFamily: 'Inter',
          darkMode: false,
        }),
        pages: {
          create: {
            title: 'Home',
            slug: 'home',
            orderIndex: 0,
            seoMetadata: jsonStringify({
              title: `${dto.title} — Home`,
              description: '',
            }),
          },
        },
      },
      include: {
        pages: true,
      },
    });

    return { ...portfolio, themeConfig: jsonParse(portfolio.themeConfig) };
  }

  async update(id: string, userId: string, dto: UpdatePortfolioDto) {
    const portfolio = await this.prisma.portfolio.findUnique({ where: { id } });

    if (!portfolio) {
      throw new NotFoundException('Portfolio not found');
    }

    if (portfolio.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    const updateData: any = { ...dto };
    if (updateData.themeConfig) updateData.themeConfig = jsonStringify(updateData.themeConfig);
    return this.prisma.portfolio.update({
      where: { id },
      data: updateData,
    });
  }

  async remove(id: string, userId: string) {
    const portfolio = await this.prisma.portfolio.findUnique({ where: { id } });

    if (!portfolio) {
      throw new NotFoundException('Portfolio not found');
    }

    if (portfolio.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    await this.prisma.portfolio.delete({ where: { id } });
    return { message: 'Portfolio deleted successfully' };
  }
}
