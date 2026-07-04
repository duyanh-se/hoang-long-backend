import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class GetBrandsRequestDto {
  @ApiPropertyOptional({ example: 'motul' })
  @IsOptional()
  @IsString()
  search?: string;
}
