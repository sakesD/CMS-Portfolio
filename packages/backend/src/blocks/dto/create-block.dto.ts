import { IsString, IsOptional, IsObject, IsInt } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateBlockDto {
  @ApiProperty({ example: 'hero' })
  @IsString()
  type: string;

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
