import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { Brand } from '@prisma/client';

export class BrandResponseDto {
  @ApiProperty({ example: '9d2b3f4a-cf21-40e2-8acc-f0b1c2d3e4f5' })
  id: string;

  @ApiProperty({ example: 'Motul' })
  name: string;

  @ApiProperty({ example: 'motul' })
  slug: string;

  @ApiPropertyOptional({
    example: 'Thương hiệu dầu nhớt và dung dịch chăm sóc xe đến từ Pháp.',
  })
  description: string | null;

  @ApiProperty({ example: 4 })
  productsCount: number;

  @ApiProperty({ example: '2026-07-04T02:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2026-07-04T02:00:00.000Z' })
  updatedAt: Date;

  constructor(partial: Partial<BrandResponseDto>) {
    Object.assign(this, partial);
  }

  static fromEntity(
    brand: Brand & { _count?: { products: number } },
  ): BrandResponseDto {
    return new BrandResponseDto({
      id: brand.id,
      name: brand.name,
      slug: brand.slug,
      description: brand.description,
      productsCount: brand._count?.products ?? 0,
      createdAt: brand.createdAt,
      updatedAt: brand.updatedAt,
    });
  }
}
