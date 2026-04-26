import { Controller, Get, Post, Patch, Delete, Param, Body, UseGuards, Request } from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation } from '@nestjs/swagger';
import { BlocksService } from './blocks.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateBlockDto } from './dto/create-block.dto';
import { UpdateBlockDto } from './dto/update-block.dto';

@ApiTags('Blocks')
@Controller()
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class BlocksController {
  constructor(private blocksService: BlocksService) {}

  @Get('pages/:pageId/blocks')
  @ApiOperation({ summary: 'List all blocks on a page' })
  findAll(@Param('pageId') pageId: string, @Request() req) {
    return this.blocksService.findAllByPage(pageId, req.user.id);
  }

  @Post('pages/:pageId/blocks')
  @ApiOperation({ summary: 'Create a new block' })
  create(@Param('pageId') pageId: string, @Request() req, @Body() dto: CreateBlockDto) {
    return this.blocksService.create(pageId, req.user.id, dto);
  }

  @Patch('blocks/:id')
  @ApiOperation({ summary: 'Update block content' })
  update(@Param('id') id: string, @Request() req, @Body() dto: UpdateBlockDto) {
    return this.blocksService.update(id, req.user.id, dto);
  }

  @Delete('blocks/:id')
  @ApiOperation({ summary: 'Delete block' })
  remove(@Param('id') id: string, @Request() req) {
    return this.blocksService.remove(id, req.user.id);
  }

  @Patch('pages/:pageId/blocks/reorder')
  @ApiOperation({ summary: 'Reorder blocks on a page' })
  reorder(
    @Param('pageId') pageId: string,
    @Request() req,
    @Body() body: { blockIds: string[] },
  ) {
    return this.blocksService.reorder(pageId, req.user.id, body.blockIds);
  }

  @Patch('pages/:pageId/blocks/batch')
  @ApiOperation({ summary: 'Batch update blocks (auto-save)' })
  batchUpdate(
    @Param('pageId') pageId: string,
    @Request() req,
    @Body() body: { blocks: UpdateBlockDto[] },
  ) {
    return this.blocksService.batchUpdate(pageId, req.user.id, body.blocks);
  }
}
