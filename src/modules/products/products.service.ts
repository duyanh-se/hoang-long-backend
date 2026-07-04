import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, Product } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateProductRequestDto } from './dto/create-product-request.dto';
import { DeleteProductResponseDto } from './dto/delete-product-response.dto';
import { FeaturedProductsListResponseDto } from './dto/featured-products-list-response.dto';
import { FeaturedProductResponseDto } from './dto/featured-product-response.dto';
import { GetFeaturedProductsRequestDto } from './dto/get-featured-products-request.dto';
import { GetProductsRequestDto } from './dto/get-products-request.dto';
import { ProductResponseDto } from './dto/product-response.dto';
import { ProductsListResponseDto } from './dto/products-list-response.dto';
import { UpdateProductRequestDto } from './dto/update-product-request.dto';

function isPrismaKnownRequestError(
  error: unknown,
): error is Prisma.PrismaClientKnownRequestError {
  return error instanceof Prisma.PrismaClientKnownRequestError;
}

function getImagePayload(imageBase64?: string, imageMimeType?: string) {
  if (!imageBase64) {
    return { imageData: undefined, imageMimeType: undefined };
  }

  const dataUrlMatch = imageBase64.match(
    /^data:(?<mime>[^;]+);base64,(?<data>.+)$/,
  );

  if (dataUrlMatch?.groups) {
    return {
      imageData: Buffer.from(dataUrlMatch.groups.data, 'base64'),
      imageMimeType: dataUrlMatch.groups.mime,
    };
  }

  return {
    imageData: Buffer.from(imageBase64, 'base64'),
    imageMimeType,
  };
}

function getPagination(page = 1, limit = 12) {
  const safePage = Math.max(1, page);
  const safeLimit = Math.max(1, limit);

  return {
    page: safePage,
    limit: safeLimit,
    skip: (safePage - 1) * safeLimit,
  };
}

function getPaginationMeta(total: number, page: number, limit: number) {
  const totalPages = Math.max(1, Math.ceil(total / limit));

  return {
    total,
    page,
    limit,
    totalPages,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1,
  };
}

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateProductRequestDto): Promise<ProductResponseDto> {
    try {
      const product = await this.prisma.product.create({
        data: {
          name: dto.name,
          slug: dto.slug,
          description: dto.description,
          price: dto.price,
          ...getImagePayload(dto.imageBase64, dto.imageMimeType),
          specs: dto.specs as Prisma.InputJsonValue | undefined,
          isActive: dto.isActive,
          category: dto.categoryId
            ? { connect: { id: dto.categoryId } }
            : undefined,
          brand: dto.brandId ? { connect: { id: dto.brandId } } : undefined,
          tags: dto.tagIds
            ? {
                connect: dto.tagIds.map((tagId) => ({ id: tagId })),
              }
            : undefined,
        },
        include: {
          category: true,
          brand: true,
          tags: true,
        },
      });

      return ProductResponseDto.fromEntity(product);
    } catch (error: unknown) {
      if (isPrismaKnownRequestError(error) && error.code === 'P2002') {
        throw new ConflictException('Slug sản phẩm đã tồn tại');
      }

      throw error;
    }
  }

  async findAll(
    query: GetProductsRequestDto,
  ): Promise<ProductsListResponseDto> {
    const { page, limit, skip } = getPagination(query.page, query.limit);
    const where: Prisma.ProductWhereInput = {
      ...(query.includeInactive ? {} : { isActive: true }),
      ...(query.search
        ? {
            OR: [
              {
                name: { contains: query.search, mode: 'insensitive' as const },
              },
              {
                slug: { contains: query.search, mode: 'insensitive' as const },
              },
            ],
          }
        : {}),
      ...(query.categoryId ? { categoryId: query.categoryId } : {}),
      ...(query.brandId ? { brandId: query.brandId } : {}),
      ...(query.tagId ? { tags: { some: { id: query.tagId } } } : {}),
    };

    const [products, total] = await this.prisma.$transaction([
      this.prisma.product.findMany({
        where,
        include: {
          category: true,
          brand: true,
          tags: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
        skip,
        take: limit,
      }),
      this.prisma.product.count({ where }),
    ]);

    return new ProductsListResponseDto({
      items: products.map((product) => ProductResponseDto.fromEntity(product)),
      ...getPaginationMeta(total, page, limit),
    });
  }

  async findFeatured(
    query: GetFeaturedProductsRequestDto,
  ): Promise<FeaturedProductsListResponseDto> {
    const { page, limit, skip } = getPagination(query.page, query.limit);
    const now = new Date();
    const where: Prisma.LandingFeaturedProductWhereInput = query.includeInactive
      ? {}
      : {
          isActive: true,
          product: { isActive: true },
          AND: [
            { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
            { OR: [{ endsAt: null }, { endsAt: { gte: now } }] },
          ],
        };

    const [featuredProducts, total] = await this.prisma.$transaction([
      this.prisma.landingFeaturedProduct.findMany({
        where,
        include: {
          product: {
            include: {
              category: true,
              brand: true,
              tags: true,
            },
          },
        },
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
        skip,
        take: limit,
      }),
      this.prisma.landingFeaturedProduct.count({ where }),
    ]);

    return new FeaturedProductsListResponseDto({
      items: featuredProducts.map((featuredProduct) =>
        FeaturedProductResponseDto.fromEntity(featuredProduct),
      ),
      ...getPaginationMeta(total, page, limit),
    });
  }

  async findOne(id: string): Promise<ProductResponseDto> {
    const product: Product | null = await this.prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        brand: true,
        tags: true,
      },
    });

    if (!product) {
      throw new NotFoundException('Không tìm thấy sản phẩm');
    }

    return ProductResponseDto.fromEntity(product);
  }

  async update(
    id: string,
    dto: UpdateProductRequestDto,
  ): Promise<ProductResponseDto> {
    const existing = await this.prisma.product.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException('Không tìm thấy sản phẩm');
    }

    try {
      const product = await this.prisma.product.update({
        where: { id },
        data: {
          name: dto.name,
          slug: dto.slug,
          description: dto.description,
          price: dto.price,
          ...getImagePayload(dto.imageBase64, dto.imageMimeType),
          specs: dto.specs as Prisma.InputJsonValue | undefined,
          isActive: dto.isActive,
          category: dto.categoryId
            ? { connect: { id: dto.categoryId } }
            : undefined,
          brand: dto.brandId ? { connect: { id: dto.brandId } } : undefined,
          tags: dto.tagIds
            ? {
                set: dto.tagIds.map((tagId) => ({ id: tagId })),
              }
            : undefined,
        },
        include: {
          category: true,
          brand: true,
          tags: true,
        },
      });

      return ProductResponseDto.fromEntity(product);
    } catch (error: unknown) {
      if (isPrismaKnownRequestError(error) && error.code === 'P2002') {
        throw new ConflictException('Slug sản phẩm đã tồn tại');
      }

      throw error;
    }
  }

  async remove(id: string): Promise<DeleteProductResponseDto> {
    const existing = await this.prisma.product.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException('Không tìm thấy sản phẩm');
    }

    const deletedProduct: Product = await this.prisma.product.delete({
      where: { id },
    });

    return new DeleteProductResponseDto({
      success: true,
      message: 'Xóa sản phẩm thành công',
      data: ProductResponseDto.fromEntity(deletedProduct),
    });
  }
}
