import { ApiProperty } from '@nestjs/swagger';
import type { ProductTag } from '@prisma/client';

export class ProductTagResponseDto {
  @ApiProperty({ example: '4a3b2c1d-5e6f-7a8b-9c0d-1e2f3a4b5c6d' })
  id: string;

  @ApiProperty({ example: 'Bán chạy' })
  name: string;

  @ApiProperty({ example: 'ban-chay' })
  slug: string;

  @ApiProperty({ example: 5 })
  productsCount: number;

  @ApiProperty({ example: '2026-07-04T02:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2026-07-04T02:00:00.000Z' })
  updatedAt: Date;

  constructor(partial: Partial<ProductTagResponseDto>) {
    Object.assign(this, partial);
  }

  static fromEntity(
    tag: ProductTag & { _count?: { products: number } },
  ): ProductTagResponseDto {
    return new ProductTagResponseDto({
      id: tag.id,
      name: tag.name,
      slug: tag.slug,
      productsCount: tag._count?.products ?? 0,
      createdAt: tag.createdAt,
      updatedAt: tag.updatedAt,
    });
  }
}
