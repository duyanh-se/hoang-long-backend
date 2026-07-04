import { ApiProperty } from '@nestjs/swagger';
import { FeaturedProductResponseDto } from './featured-product-response.dto';

export class FeaturedProductsListResponseDto {
  @ApiProperty({ type: FeaturedProductResponseDto, isArray: true })
  items!: FeaturedProductResponseDto[];

  @ApiProperty({ example: 4 })
  total!: number;

  @ApiProperty({ example: 1 })
  page!: number;

  @ApiProperty({ example: 6 })
  limit!: number;

  @ApiProperty({ example: 1 })
  totalPages!: number;

  @ApiProperty({ example: false })
  hasNextPage!: boolean;

  @ApiProperty({ example: false })
  hasPreviousPage!: boolean;

  constructor(partial: Partial<FeaturedProductsListResponseDto>) {
    Object.assign(this, partial);
  }
}
