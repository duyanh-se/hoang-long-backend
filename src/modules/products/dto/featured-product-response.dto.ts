import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type {
  Brand,
  Product,
  ProductCategory,
  ProductTag,
} from '@prisma/client';
import { ProductResponseDto } from './product-response.dto';

type FeaturedProductEntity = {
  id: string;
  badge: string | null;
  titleOverride: string | null;
  descriptionOverride: string | null;
  sortOrder: number;
  isActive: boolean;
  startsAt: Date | null;
  endsAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  product: Product & {
    category?: ProductCategory | null;
    brand?: Brand | null;
    tags?: ProductTag[];
  };
};

export class FeaturedProductResponseDto {
  @ApiProperty({ example: 'featured-id' })
  id!: string;

  @ApiPropertyOptional({ example: 'Bán chạy xe ga' })
  badge!: string | null;

  @ApiPropertyOptional({ example: 'Combo dầu nhớt xe ga đi phố' })
  titleOverride!: string | null;

  @ApiPropertyOptional({
    example: 'Lựa chọn nổi bật cho khách đi xe tay ga hằng ngày.',
  })
  descriptionOverride!: string | null;

  @ApiProperty({ example: 1 })
  sortOrder!: number;

  @ApiProperty({ example: true })
  isActive!: boolean;

  @ApiPropertyOptional({ example: '2026-07-04T02:00:00.000Z' })
  startsAt!: Date | null;

  @ApiPropertyOptional({ example: '2026-08-04T02:00:00.000Z' })
  endsAt!: Date | null;

  @ApiProperty({ type: ProductResponseDto })
  product!: ProductResponseDto;

  @ApiProperty({ example: '2026-07-04T02:00:00.000Z' })
  createdAt!: Date;

  @ApiProperty({ example: '2026-07-04T02:00:00.000Z' })
  updatedAt!: Date;

  constructor(partial: Partial<FeaturedProductResponseDto>) {
    Object.assign(this, partial);
  }

  static fromEntity(featuredProduct: FeaturedProductEntity) {
    return new FeaturedProductResponseDto({
      id: featuredProduct.id,
      badge: featuredProduct.badge,
      titleOverride: featuredProduct.titleOverride,
      descriptionOverride: featuredProduct.descriptionOverride,
      sortOrder: featuredProduct.sortOrder,
      isActive: featuredProduct.isActive,
      startsAt: featuredProduct.startsAt,
      endsAt: featuredProduct.endsAt,
      product: ProductResponseDto.fromEntity(featuredProduct.product),
      createdAt: featuredProduct.createdAt,
      updatedAt: featuredProduct.updatedAt,
    });
  }
}
