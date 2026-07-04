import { ApiProperty } from '@nestjs/swagger';
import { BrandResponseDto } from './brand-response.dto';

export class DeleteBrandResponseDto {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({ example: 'Xóa thương hiệu thành công' })
  message: string;

  @ApiProperty({ type: BrandResponseDto })
  data: BrandResponseDto;

  constructor(partial: Partial<DeleteBrandResponseDto>) {
    Object.assign(this, partial);
  }
}
