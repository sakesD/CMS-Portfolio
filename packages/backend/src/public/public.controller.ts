import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { PublicService } from './public.service';

@ApiTags('Public')
@Controller('public')
export class PublicController {
  constructor(private publicService: PublicService) {}

  @Get('portfolio/:username')
  @ApiOperation({ summary: 'Get published portfolio by username' })
  getPortfolio(@Param('username') username: string) {
    return this.publicService.getPortfolioByUsername(username);
  }

  @Get('portfolio/:username/pages/:slug')
  @ApiOperation({ summary: 'Get specific page from published portfolio' })
  getPage(
    @Param('username') username: string,
    @Param('slug') slug: string,
  ) {
    return this.publicService.getPageBySlug(username, slug);
  }
}
