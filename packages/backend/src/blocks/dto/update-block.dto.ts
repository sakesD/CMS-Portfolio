import { IsString, IsOptional, IsObject, IsInt } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateBlockDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  id?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  type?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsInt()
  orderIndex?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsObject()
  content?: Record<string, any>;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsObject()
  styleOverrides?: Record<string, any>;
}
