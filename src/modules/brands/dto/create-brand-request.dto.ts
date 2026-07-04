import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateBrandRequestDto {
  @ApiProperty({ example: 'Motul' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ example: 'motul' })
  @IsString()
  @IsNotEmpty()
  slug!: string;

  @ApiPropertyOptional({
    example: 'Thương hiệu dầu nhớt và dung dịch chăm sóc xe đến từ Pháp.',
  })
  @IsOptional()
  @IsString()
  description?: string;
}
