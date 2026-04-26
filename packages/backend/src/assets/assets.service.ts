import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LocalStorageService } from './local-storage.service';
import { ImageProcessorService } from './image-processor.service';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class AssetsService {
  constructor(
    private prisma: PrismaService,
    private storage: LocalStorageService,
    private imageProcessor: ImageProcessorService,
  ) {}

  async upload(
    userId: string,
    file: Express.Multer.File,
  ) {
    const fileId = uuidv4();
    const ext = file.originalname.split('.').pop();

    // Process image through Sharp pipeline
    const processed = await this.imageProcessor.process(file.buffer, file.mimetype);

    // Upload 3 variants to local storage
    const [thumbnailUrl, webUrl, originalUrl] = await Promise.all([
      this.storage.upload(
        processed.thumbnail.buffer,
        `${userId}/${fileId}/thumb.webp`,
        'image/webp',
      ),
      this.storage.upload(
        processed.web.buffer,
        `${userId}/${fileId}/web.webp`,
        'image/webp',
      ),
      this.storage.upload(
        processed.original.buffer,
        `${userId}/${fileId}/original.${ext}`,
        file.mimetype,
      ),
    ]);

    // Save asset record to DB
    const asset = await this.prisma.asset.create({
      data: {
        userId,
        originalFilename: file.originalname,
        mimeType: file.mimetype,
        fileSize: file.size,
        thumbnailUrl,
        webUrl,
        originalUrl,
      },
    });

    return asset;
  }

  async findAll(userId: string) {
    return this.prisma.asset.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async remove(id: string, userId: string) {
    const asset = await this.prisma.asset.findUnique({ where: { id } });

    if (!asset) throw new NotFoundException('Asset not found');
    if (asset.userId !== userId) throw new NotFoundException('Asset not found');

    // Delete from local storage
    try {
      const extractPath = (url: string) => {
        const parts = url.split('/uploads/');
        return parts[1] || '';
      };

      await Promise.all([
        asset.thumbnailUrl && this.storage.delete(extractPath(asset.thumbnailUrl)),
        asset.webUrl && this.storage.delete(extractPath(asset.webUrl)),
        this.storage.delete(extractPath(asset.originalUrl)),
      ].filter(Boolean));
    } catch (error) {
      // Log but don't fail — DB record still gets deleted
      console.warn('Failed to delete some files from local storage:', error.message);
    }

    await this.prisma.asset.delete({ where: { id } });
    return { message: 'Asset deleted' };
  }
}
