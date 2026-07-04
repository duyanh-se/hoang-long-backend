import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsPositive,
  IsString,
  IsUUID,
} from 'class-validator';

export class CreateProductRequestDto {
  @ApiProperty({ example: 'Dầu nhớt Hoàng Long 10W-40' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ example: 'dau-nhot-hoang-long-10w-40' })
  @IsString()
  @IsNotEmpty()
  slug!: string;

  @ApiPropertyOptional({
    example: 'Dầu nhớt phù hợp cho xe tay ga và xe số.',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: 120000 })
  @IsOptional()
  @Transform(({ value }) =>
    value === undefined || value === null || value === ''
      ? undefined
      : Number(value),
  )
  @IsPositive()
  price?: number;

  @ApiPropertyOptional({
    example: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...',
    description: 'Ảnh sản phẩm lưu trực tiếp vào DB dưới dạng base64',
  })
  @IsOptional()
  @IsString()
  imageBase64?: string;

  @ApiPropertyOptional({ example: 'image/png' })
  @IsOptional()
  @IsString()
  imageMimeType?: string;

  @ApiPropertyOptional({
    example: {
      viscosity: '10W-40',
      type: 'Tổng hợp toàn phần',
    },
    description: 'Thông số linh hoạt của sản phẩm',
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') {
      return undefined;
    }

    if (typeof value !== 'string') {
      return value as Record<string, unknown>;
    }

    try {
      return JSON.parse(value) as Record<string, unknown>;
    } catch {
      return value;
    }
  })
  @IsObject()
  specs?: Record<string, unknown>;

  @ApiPropertyOptional({ example: 'e6d2b2aa-ffa8-4e88-b127-1a2b3c4d5e6f' })
  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @ApiPropertyOptional({ example: '9d2b3f4a-cf21-40e2-8acc-f0b1c2d3e4f5' })
  @IsOptional()
  @IsUUID()
  brandId?: string;

  @ApiPropertyOptional({
    example: ['4a3b2c1d-5e6f-7a8b-9c0d-1e2f3a4b5c6d'],
    type: [String],
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') {
      return undefined;
    }

    if (Array.isArray(value)) {
      return value as string[];
    }

    if (typeof value === 'string') {
      try {
        const parsed = JSON.parse(value) as unknown;

        if (Array.isArray(parsed)) {
          return parsed as string[];
        }
      } catch {
        return value
          .split(',')
          .map((tagId) => tagId.trim())
          .filter(Boolean);
      }
    }

    return value as string[];
  })
  @IsArray()
  @IsUUID('all', { each: true })
  tagIds?: string[];

  @ApiPropertyOptional({ example: true, default: true })
  @IsOptional()
  @Transform(({ value }) =>
    value === undefined || value === null || value === ''
      ? undefined
      : value === true || value === 'true',
  )
  @IsBoolean()
  isActive?: boolean;
}
