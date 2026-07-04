import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateProductTagRequestDto {
  @ApiProperty({ example: 'Bán chạy' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ example: 'ban-chay' })
  @IsString()
  @IsNotEmpty()
  slug!: string;
}
