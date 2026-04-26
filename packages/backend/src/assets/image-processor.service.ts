import { Injectable, Logger } from '@nestjs/common';
import sharp from 'sharp';

export interface ProcessedImage {
  thumbnail: { buffer: Buffer; width: number; height: number; format: string };
  web: { buffer: Buffer; width: number; height: number; format: string };
  original: { buffer: Buffer; width: number; height: number; format: string };
}

@Injectable()
export class ImageProcessorService {
  private readonly logger = new Logger(ImageProcessorService.name);

  async process(inputBuffer: Buffer, mimeType: string): Promise<ProcessedImage> {
    const metadata = await sharp(inputBuffer).metadata();
    this.logger.log(
      `Processing image: ${metadata.width}x${metadata.height}, ${metadata.format}`,
    );

    // 1. Thumbnail — 200px wide, WebP, 80% quality
    const thumbnail = await sharp(inputBuffer)
      .resize(200, 200, { fit: 'cover', position: 'center' })
      .webp({ quality: 80 })
      .toBuffer({ resolveWithObject: true });

    // 2. Web-Optimized — max 1200px wide, WebP, 85% quality
    const web = await sharp(inputBuffer)
      .resize(1200, null, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 85 })
      .toBuffer({ resolveWithObject: true });

    // 3. High-Res Original — keep as-is but strip metadata for privacy
    const original = await sharp(inputBuffer)
      .rotate() // Auto-rotate based on EXIF
      .toBuffer({ resolveWithObject: true });

    return {
      thumbnail: {
        buffer: thumbnail.data,
        width: thumbnail.info.width,
        height: thumbnail.info.height,
        format: 'webp',
      },
      web: {
        buffer: web.data,
        width: web.info.width,
        height: web.info.height,
        format: 'webp',
      },
      original: {
        buffer: original.data,
        width: original.info.width,
        height: original.info.height,
        format: metadata.format || 'jpeg',
      },
    };
  }
}
