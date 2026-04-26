import { Module } from '@nestjs/common';
import { AssetsController } from './assets.controller';
import { AssetsService } from './assets.service';
import { LocalStorageService } from './local-storage.service';
import { ImageProcessorService } from './image-processor.service';

@Module({
  controllers: [AssetsController],
  providers: [AssetsService, LocalStorageService, ImageProcessorService],
  exports: [AssetsService, LocalStorageService],
})
export class AssetsModule {}
