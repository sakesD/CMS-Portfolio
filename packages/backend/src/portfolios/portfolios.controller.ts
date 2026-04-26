import { Controller, Get, Post, Patch, Delete, Param, Body, UseGuards, Request } from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation } from '@nestjs/swagger';
import { PortfoliosService } from './portfolios.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreatePortfolioDto } from './dto/create-portfolio.dto';
import { UpdatePortfolioDto } from './dto/update-portfolio.dto';

@ApiTags('Portfolios')
@Controller('portfolios')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PortfoliosController {
  constructor(private portfoliosService: PortfoliosService) {}

  @Get()
  @ApiOperation({ summary: 'List all portfolios for current user' })
  findAll(@Request() req) {
    return this.portfoliosService.findAll(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get portfolio by ID with pages and blocks' })
  findOne(@Param('id') id: string, @Request() req) {
    return this.portfoliosService.findOne(id, req.user.id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new portfolio' })
  create(@Request() req, @Body() dto: CreatePortfolioDto) {
    return this.portfoliosService.create(req.user.id, dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update portfolio settings' })
  update(@Param('id') id: string, @Request() req, @Body() dto: UpdatePortfolioDto) {
    return this.portfoliosService.update(id, req.user.id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete portfolio' })
  remove(@Param('id') id: string, @Request() req) {
    return this.portfoliosService.remove(id, req.user.id);
  }
}
