import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { jsonParse } from '../common/json.utils';

@Injectable()
export class PublicService {
  constructor(private prisma: PrismaService) {}

  async getPortfolioByUsername(username: string) {
    const user = await this.prisma.user.findUnique({
      where: { username },
      select: {
        id: true,
        username: true,
        avatarUrl: true,
        portfolios: {
          where: { isPublished: true },
          include: {
            pages: {
              orderBy: { orderIndex: 'asc' },
              select: {
                id: true,
                title: true,
                slug: true,
                orderIndex: true,
                seoMetadata: true,
              },
            },
          },
          take: 1, // Return the first published portfolio
        },
      },
    });

    if (!user || user.portfolios.length === 0) {
      throw new NotFoundException('Portfolio not found');
    }

    const portfolio = user.portfolios[0];

    return {
      user: { username: user.username, avatarUrl: user.avatarUrl },
      portfolio: {
        id: portfolio.id,
        title: portfolio.title,
        slug: portfolio.slug,
        themeConfig: jsonParse(portfolio.themeConfig),
        pages: portfolio.pages.map(p => ({ ...p, seoMetadata: jsonParse(p.seoMetadata) })),
      },
    };
  }

  async getPageBySlug(username: string, pageSlug: string) {
    const user = await this.prisma.user.findUnique({
      where: { username },
      select: {
        portfolios: {
          where: { isPublished: true },
          select: { id: true },
          take: 1,
        },
      },
    });

    if (!user || user.portfolios.length === 0) {
      throw new NotFoundException('Portfolio not found');
    }

    const portfolioId = user.portfolios[0].id;

    const page = await this.prisma.page.findFirst({
      where: {
        portfolioId,
        slug: pageSlug,
      },
      include: {
        blocks: { orderBy: { orderIndex: 'asc' } },
        portfolio: {
          select: {
            title: true,
            themeConfig: true,
            user: {
              select: { username: true, avatarUrl: true },
            },
          },
        },
      },
    });

    if (!page) {
      throw new NotFoundException('Page not found');
    }

    return {
      page: {
        id: page.id,
        title: page.title,
        slug: page.slug,
        seoMetadata: jsonParse(page.seoMetadata),
        blocks: page.blocks.map(b => ({
          ...b,
          content: jsonParse(b.content),
          styleOverrides: jsonParse(b.styleOverrides),
        })),
      },
      portfolio: {
        title: page.portfolio.title,
        themeConfig: jsonParse(page.portfolio.themeConfig),
      },
      user: page.portfolio.user,
    };
  }
}
