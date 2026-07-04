import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class GetProductCategoriesRequestDto {
  @ApiPropertyOptional({ example: 'dầu nhớt' })
  @IsOptional()
  @IsString()
  search?: string;
}
