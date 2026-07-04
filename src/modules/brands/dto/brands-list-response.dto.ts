import { ApiProperty } from '@nestjs/swagger';
import { BrandResponseDto } from './brand-response.dto';

export class BrandsListResponseDto {
  @ApiProperty({ type: BrandResponseDto, isArray: true })
  items: BrandResponseDto[];

  @ApiProperty({ example: 8 })
  total: number;

  constructor(partial: Partial<BrandsListResponseDto>) {
    Object.assign(this, partial);
  }
}
