import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class GetProductTagsRequestDto {
  @ApiPropertyOptional({ example: 'bán chạy' })
  @IsOptional()
  @IsString()
  search?: string;
}
