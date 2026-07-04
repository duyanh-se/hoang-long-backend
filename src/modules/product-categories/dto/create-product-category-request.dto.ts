import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateProductCategoryRequestDto {
  @ApiProperty({ example: 'Dầu nhớt xe ga' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ example: 'dau-nhot-xe-ga' })
  @IsString()
  @IsNotEmpty()
  slug!: string;

  @ApiPropertyOptional({
    example: 'Các dòng dầu nhớt tối ưu cho xe tay ga phổ thông và cao cấp.',
  })
  @IsOptional()
  @IsString()
  description?: string;
}
