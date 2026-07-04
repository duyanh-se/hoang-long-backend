import { ApiProperty } from '@nestjs/swagger';
import { ProductTagResponseDto } from './product-tag-response.dto';

export class DeleteProductTagResponseDto {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({ example: 'Xóa tag sản phẩm thành công' })
  message: string;

  @ApiProperty({ type: ProductTagResponseDto })
  data: ProductTagResponseDto;

  constructor(partial: Partial<DeleteProductTagResponseDto>) {
    Object.assign(this, partial);
  }
}
