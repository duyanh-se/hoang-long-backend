import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { ProductCategory } from '@prisma/client';

export class ProductCategoryResponseDto {
  @ApiProperty({ example: 'e6d2b2aa-ffa8-4e88-b127-1a2b3c4d5e6f' })
  id: string;

  @ApiProperty({ example: 'Dầu nhớt xe ga' })
  name: string;

  @ApiProperty({ example: 'dau-nhot-xe-ga' })
  slug: string;

  @ApiPropertyOptional({
    example: 'Các dòng dầu nhớt tối ưu cho xe tay ga phổ thông và cao cấp.',
  })
  description: string | null;

  @ApiProperty({ example: 8 })
  productsCount: number;

  @ApiProperty({ example: '2026-07-04T02:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2026-07-04T02:00:00.000Z' })
  updatedAt: Date;

  constructor(partial: Partial<ProductCategoryResponseDto>) {
    Object.assign(this, partial);
  }

  static fromEntity(
    category: ProductCategory & { _count?: { products: number } },
  ): ProductCategoryResponseDto {
    return new ProductCategoryResponseDto({
      id: category.id,
      name: category.name,
      slug: category.slug,
      description: category.description,
      productsCount: category._count?.products ?? 0,
      createdAt: category.createdAt,
      updatedAt: category.updatedAt,
    });
  }
}
