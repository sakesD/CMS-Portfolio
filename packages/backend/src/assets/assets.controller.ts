import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  UseGuards,
  Request,
  UseInterceptors,
  UploadedFile,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiTags, ApiOperation, ApiConsumes } from '@nestjs/swagger';
import { AssetsService } from './assets.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Assets')
@Controller('assets')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class AssetsController {
  constructor(private assetsService: AssetsService) {}

  @Post('upload')
  @ApiOperation({ summary: 'Upload an image — processes into 3 variants' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  upload(
    @Request() req,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 20 * 1024 * 1024 }), // 20MB
          new FileTypeValidator({ fileType: /image\/(jpeg|png|gif|webp|avif|svg\+xml)/ }),
        ],
      }),
    )
    file: Express.Multer.File,
  ) {
    return this.assetsService.upload(req.user.id, file);
  }

  @Get()
  @ApiOperation({ summary: 'List all assets for current user' })
  findAll(@Request() req) {
    return this.assetsService.findAll(req.user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an asset' })
  remove(@Param('id') id: string, @Request() req) {
    return this.assetsService.remove(id, req.user.id);
  }
}
