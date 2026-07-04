import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type {
  Brand,
  Product,
  ProductCategory,
  ProductTag,
} from '@prisma/client';

export class ProductResponseDto {
  @ApiProperty({ example: 'c7be3b7b-08c3-4d2c-9f34-1c3e4f5f6a10' })
  id: string;

  @ApiProperty({ example: 'Dầu nhớt Hoàng Long 10W-40' })
  name: string;

  @ApiProperty({ example: 'dau-nhot-hoang-long-10w-40' })
  slug: string;

  @ApiPropertyOptional({ example: 'Dầu nhớt phù hợp cho xe tay ga và xe số.' })
  description: string | null;

  @ApiPropertyOptional({ example: 120000 })
  price: number | null;

  @ApiPropertyOptional({
    example: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...',
  })
  imageBase64: string | null;

  @ApiPropertyOptional({ example: 'image/png' })
  imageMimeType: string | null;

  @ApiPropertyOptional({
    example: {
      viscosity: '10W-40',
      type: 'Tổng hợp toàn phần',
    },
  })
  specs: unknown;

  @ApiPropertyOptional({
    example: {
      id: 'category-id',
      name: 'Phụ tùng xe ga',
      slug: 'phu-tung-xe-ga',
    },
  })
  category: {
    id: string;
    name: string;
    slug: string;
  } | null;

  @ApiPropertyOptional({
    example: {
      id: 'brand-id',
      name: 'Yamaha',
      slug: 'yamaha',
    },
  })
  brand: {
    id: string;
    name: string;
    slug: string;
  } | null;

  @ApiPropertyOptional({
    example: [
      { id: 'tag-1', name: 'Xe ga', slug: 'xe-ga' },
      { id: 'tag-2', name: 'Phụ tùng', slug: 'phu-tung' },
    ],
  })
  tags: { id: string; name: string; slug: string }[] | null;

  @ApiProperty({ example: true })
  isActive: boolean;

  @ApiProperty({ example: '2026-07-01T02:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2026-07-01T02:00:00.000Z' })
  updatedAt: Date;

  constructor(partial: Partial<ProductResponseDto>) {
    Object.assign(this, partial);
  }

  static fromEntity(
    product: Product & {
      category?: ProductCategory | null;
      brand?: Brand | null;
      tags?: ProductTag[];
    },
  ): ProductResponseDto {
    return new ProductResponseDto({
      id: product.id,
      name: product.name,
      slug: product.slug,
      description: product.description,
      price: product.price === null ? null : Number(product.price.toString()),
      imageBase64: product.imageData
        ? Buffer.from(product.imageData).toString('base64')
        : null,
      imageMimeType: product.imageMimeType,
      specs: product.specs,
      category: product.category
        ? {
            id: product.category.id,
            name: product.category.name,
            slug: product.category.slug,
          }
        : null,
      brand: product.brand
        ? {
            id: product.brand.id,
            name: product.brand.name,
            slug: product.brand.slug,
          }
        : null,
      tags: product.tags
        ? product.tags.map((tag) => ({
            id: tag.id,
            name: tag.name,
            slug: tag.slug,
          }))
        : null,
      isActive: product.isActive,
      createdAt: product.createdAt,
      updatedAt: product.updatedAt,
    });
  }
}
