import { ApiProperty } from '@nestjs/swagger';
import { ProductTagResponseDto } from './product-tag-response.dto';

export class ProductTagsListResponseDto {
  @ApiProperty({ type: ProductTagResponseDto, isArray: true })
  items: ProductTagResponseDto[];

  @ApiProperty({ example: 9 })
  total: number;

  constructor(partial: Partial<ProductTagsListResponseDto>) {
    Object.assign(this, partial);
  }
}
