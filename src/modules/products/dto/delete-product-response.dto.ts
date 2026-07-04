import { ApiProperty } from '@nestjs/swagger';
import { ProductResponseDto } from './product-response.dto';

export class DeleteProductResponseDto {
  @ApiProperty({ example: true })
  success?: boolean;

  @ApiProperty({ example: 'Xóa sản phẩm thành công' })
  message?: string;

  @ApiProperty({ type: ProductResponseDto })
  data?: ProductResponseDto;

  constructor(partial: Partial<DeleteProductResponseDto>) {
    Object.assign(this, partial);
  }
}
