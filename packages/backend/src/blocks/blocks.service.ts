import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBlockDto } from './dto/create-block.dto';
import { UpdateBlockDto } from './dto/update-block.dto';
import { jsonStringify, jsonParse } from '../common/json.utils';

@Injectable()
export class BlocksService {
  constructor(private prisma: PrismaService) {}

  async findAllByPage(pageId: string, userId: string) {
    await this.verifyPageOwnership(pageId, userId);

    const blocks = await this.prisma.block.findMany({
      where: { pageId },
      orderBy: { orderIndex: 'asc' },
    });
    return blocks.map(b => ({ ...b, content: jsonParse(b.content), styleOverrides: jsonParse(b.styleOverrides) }));
  }

  async create(pageId: string, userId: string, dto: CreateBlockDto) {
    await this.verifyPageOwnership(pageId, userId);

    // Get next order index
    const lastBlock = await this.prisma.block.findFirst({
      where: { pageId },
      orderBy: { orderIndex: 'desc' },
    });

    const block = await this.prisma.block.create({
      data: {
        pageId,
        type: dto.type,
        orderIndex: dto.orderIndex ?? (lastBlock?.orderIndex ?? -1) + 1,
        content: jsonStringify(dto.content || this.getDefaultContent(dto.type)),
        styleOverrides: jsonStringify(dto.styleOverrides || {}),
      },
    });
    return { ...block, content: jsonParse(block.content), styleOverrides: jsonParse(block.styleOverrides) };
  }

  async update(id: string, userId: string, dto: UpdateBlockDto) {
    const block = await this.getBlockWithOwnership(id, userId);

    const updated = await this.prisma.block.update({
      where: { id },
      data: {
        ...(dto.content && { content: jsonStringify(dto.content) }),
        ...(dto.styleOverrides && { styleOverrides: jsonStringify(dto.styleOverrides) }),
        ...(dto.type && { type: dto.type }),
      },
    });
    return { ...updated, content: jsonParse(updated.content), styleOverrides: jsonParse(updated.styleOverrides) };
  }

  async remove(id: string, userId: string) {
    await this.getBlockWithOwnership(id, userId);

    await this.prisma.block.delete({ where: { id } });
    return { message: 'Block deleted' };
  }

  async reorder(pageId: string, userId: string, blockIds: string[]) {
    await this.verifyPageOwnership(pageId, userId);

    const updates = blockIds.map((id, index) =>
      this.prisma.block.update({
        where: { id },
        data: { orderIndex: index },
      }),
    );

    await this.prisma.$transaction(updates);
    return { message: 'Blocks reordered' };
  }

  async batchUpdate(pageId: string, userId: string, blocks: UpdateBlockDto[]) {
    await this.verifyPageOwnership(pageId, userId);

    const updates = blocks.map((block) =>
      this.prisma.block.update({
        where: { id: block.id },
        data: {
          ...(block.content && { content: jsonStringify(block.content) }),
          ...(block.styleOverrides && { styleOverrides: jsonStringify(block.styleOverrides) }),
          ...(block.orderIndex !== undefined && { orderIndex: block.orderIndex }),
        },
      }),
    );

    await this.prisma.$transaction(updates);
    return { message: `${blocks.length} blocks updated` };
  }

  private getDefaultContent(type: string): Record<string, any> {
    const defaults: Record<string, any> = {
      hero: {
        title: 'Your Headline Here',
        subtitle: 'A brief description of what you do',
        backgroundImage: null,
        ctaText: 'Learn More',
        ctaUrl: '#',
      },
      about: {
        heading: 'About Me',
        body: 'Tell your story here...',
        image: null,
        layout: 'right',
      },
      gallery: {
        images: [],
        columns: 3,
        gap: 16,
        lightbox: true,
      },
      text: {
        content: '<p>Start writing here...</p>',
        alignment: 'left',
      },
      skills: {
        heading: 'Skills',
        skills: [],
        layout: 'grid',
      },
      projects: {
        heading: 'Projects',
        projects: [],
      },
      testimonial: {
        testimonials: [],
      },
      contact: {
        heading: 'Contact',
        email: '',
        phone: null,
        socials: [],
        formEnabled: false,
      },
    };

    return defaults[type] || {};
  }

  private async getBlockWithOwnership(blockId: string, userId: string) {
    const block = await this.prisma.block.findUnique({
      where: { id: blockId },
      include: {
        page: {
          include: {
            portfolio: { select: { userId: true } },
          },
        },
      },
    });

    if (!block) throw new NotFoundException('Block not found');
    if (block.page.portfolio.userId !== userId) throw new ForbiddenException('Access denied');

    return block;
  }

  private async verifyPageOwnership(pageId: string, userId: string) {
    const page = await this.prisma.page.findUnique({
      where: { id: pageId },
      include: { portfolio: { select: { userId: true } } },
    });

    if (!page) throw new NotFoundException('Page not found');
    if (page.portfolio.userId !== userId) throw new ForbiddenException('Access denied');
  }
}
