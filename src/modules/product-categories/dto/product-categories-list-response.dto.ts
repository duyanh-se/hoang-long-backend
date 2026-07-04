import { ApiProperty } from '@nestjs/swagger';
import { ProductCategoryResponseDto } from './product-category-response.dto';

export class ProductCategoriesListResponseDto {
  @ApiProperty({ type: ProductCategoryResponseDto, isArray: true })
  items: ProductCategoryResponseDto[];

  @ApiProperty({ example: 8 })
  total: number;

  constructor(partial: Partial<ProductCategoriesListResponseDto>) {
    Object.assign(this, partial);
  }
}
