import { ApiProperty } from '@nestjs/swagger';
import { ProductCategoryResponseDto } from './product-category-response.dto';

export class DeleteProductCategoryResponseDto {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({ example: 'Xóa danh mục sản phẩm thành công' })
  message: string;

  @ApiProperty({ type: ProductCategoryResponseDto })
  data: ProductCategoryResponseDto;

  constructor(partial: Partial<DeleteProductCategoryResponseDto>) {
    Object.assign(this, partial);
  }
}
