import { Controller, Get, Post, Patch, Delete, Param, Body, UseGuards, Request } from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation } from '@nestjs/swagger';
import { PagesService } from './pages.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreatePageDto } from './dto/create-page.dto';
import { UpdatePageDto } from './dto/update-page.dto';

@ApiTags('Pages')
@Controller()
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PagesController {
  constructor(private pagesService: PagesService) {}

  @Get('portfolios/:portfolioId/pages')
  @ApiOperation({ summary: 'List all pages in a portfolio' })
  findAll(@Param('portfolioId') portfolioId: string, @Request() req) {
    return this.pagesService.findAllByPortfolio(portfolioId, req.user.id);
  }

  @Post('portfolios/:portfolioId/pages')
  @ApiOperation({ summary: 'Create a new page' })
  create(@Param('portfolioId') portfolioId: string, @Request() req, @Body() dto: CreatePageDto) {
    return this.pagesService.create(portfolioId, req.user.id, dto);
  }

  @Get('pages/:id')
  @ApiOperation({ summary: 'Get page with blocks' })
  findOne(@Param('id') id: string, @Request() req) {
    return this.pagesService.findOne(id, req.user.id);
  }

  @Patch('pages/:id')
  @ApiOperation({ summary: 'Update page' })
  update(@Param('id') id: string, @Request() req, @Body() dto: UpdatePageDto) {
    return this.pagesService.update(id, req.user.id, dto);
  }

  @Delete('pages/:id')
  @ApiOperation({ summary: 'Delete page' })
  remove(@Param('id') id: string, @Request() req) {
    return this.pagesService.remove(id, req.user.id);
  }

  @Patch('portfolios/:portfolioId/pages/reorder')
  @ApiOperation({ summary: 'Reorder pages' })
  reorder(
    @Param('portfolioId') portfolioId: string,
    @Request() req,
    @Body() body: { pageIds: string[] },
  ) {
    return this.pagesService.reorder(portfolioId, req.user.id, body.pageIds);
  }
}
