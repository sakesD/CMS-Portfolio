import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class LocalStorageService implements OnModuleInit {
  private readonly logger = new Logger(LocalStorageService.name);
  private uploadDir: string;
  private backendUrl: string;

  constructor(private config: ConfigService) {
    // Store uploads in packages/backend/uploads/
    this.uploadDir = path.resolve(process.cwd(), 'uploads');
    this.backendUrl = this.config.get<string>('BACKEND_URL', 'http://localhost:4000');
  }

  async onModuleInit() {
    // Ensure uploads directory exists
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
      this.logger.log(`Created uploads directory: ${this.uploadDir}`);
    }
    this.logger.log(`Local storage ready — uploads dir: ${this.uploadDir}`);
  }

  /**
   * Save a file to local disk and return the publicly accessible URL.
   */
  async upload(
    buffer: Buffer,
    objectName: string,
    contentType: string,
  ): Promise<string> {
    const filePath = path.join(this.uploadDir, objectName);
    const dir = path.dirname(filePath);

    // Ensure subdirectory exists
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    fs.writeFileSync(filePath, buffer);
    this.logger.log(`Saved file: ${objectName} (${buffer.length} bytes)`);

    // Return a URL that maps to the static file serve route
    return `${this.backendUrl}/uploads/${objectName}`;
  }

  /**
   * Delete a file from local disk.
   */
  async delete(objectName: string): Promise<void> {
    const filePath = path.join(this.uploadDir, objectName);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      this.logger.log(`Deleted file: ${objectName}`);
    }
  }

  getUploadDir(): string {
    return this.uploadDir;
  }
}
