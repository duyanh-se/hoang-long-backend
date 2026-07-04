import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, ProductCategory } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateProductCategoryRequestDto } from './dto/create-product-category-request.dto';
import { DeleteProductCategoryResponseDto } from './dto/delete-product-category-response.dto';
import { GetProductCategoriesRequestDto } from './dto/get-product-categories-request.dto';
import { ProductCategoriesListResponseDto } from './dto/product-categories-list-response.dto';
import { ProductCategoryResponseDto } from './dto/product-category-response.dto';
import { UpdateProductCategoryRequestDto } from './dto/update-product-category-request.dto';

function isPrismaKnownRequestError(
  error: unknown,
): error is Prisma.PrismaClientKnownRequestError {
  return error instanceof Prisma.PrismaClientKnownRequestError;
}

@Injectable()
export class ProductCategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    dto: CreateProductCategoryRequestDto,
  ): Promise<ProductCategoryResponseDto> {
    try {
      const category = await this.prisma.productCategory.create({
        data: dto,
        include: { _count: { select: { products: true } } },
      });

      return ProductCategoryResponseDto.fromEntity(category);
    } catch (error: unknown) {
      if (isPrismaKnownRequestError(error) && error.code === 'P2002') {
        throw new ConflictException('Tên hoặc slug danh mục đã tồn tại');
      }

      throw error;
    }
  }

  async findAll(
    query: GetProductCategoriesRequestDto,
  ): Promise<ProductCategoriesListResponseDto> {
    const where: Prisma.ProductCategoryWhereInput = query.search
      ? {
          OR: [
            { name: { contains: query.search, mode: 'insensitive' } },
            { slug: { contains: query.search, mode: 'insensitive' } },
          ],
        }
      : {};

    const categories = await this.prisma.productCategory.findMany({
      where,
      include: { _count: { select: { products: true } } },
      orderBy: { name: 'asc' },
    });

    return new ProductCategoriesListResponseDto({
      items: categories.map((category) =>
        ProductCategoryResponseDto.fromEntity(category),
      ),
      total: categories.length,
    });
  }

  async findOne(id: string): Promise<ProductCategoryResponseDto> {
    const category = await this.prisma.productCategory.findUnique({
      where: { id },
      include: { _count: { select: { products: true } } },
    });

    if (!category) {
      throw new NotFoundException('Không tìm thấy danh mục sản phẩm');
    }

    return ProductCategoryResponseDto.fromEntity(category);
  }

  async update(
    id: string,
    dto: UpdateProductCategoryRequestDto,
  ): Promise<ProductCategoryResponseDto> {
    await this.ensureExists(id);

    try {
      const category = await this.prisma.productCategory.update({
        where: { id },
        data: dto,
        include: { _count: { select: { products: true } } },
      });

      return ProductCategoryResponseDto.fromEntity(category);
    } catch (error: unknown) {
      if (isPrismaKnownRequestError(error) && error.code === 'P2002') {
        throw new ConflictException('Tên hoặc slug danh mục đã tồn tại');
      }

      throw error;
    }
  }

  async remove(id: string): Promise<DeleteProductCategoryResponseDto> {
    await this.ensureExists(id);

    const deletedCategory: ProductCategory =
      await this.prisma.productCategory.delete({
        where: { id },
      });

    return new DeleteProductCategoryResponseDto({
      success: true,
      message: 'Xóa danh mục sản phẩm thành công',
      data: ProductCategoryResponseDto.fromEntity(deletedCategory),
    });
  }

  private async ensureExists(id: string): Promise<void> {
    const existing = await this.prisma.productCategory.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existing) {
      throw new NotFoundException('Không tìm thấy danh mục sản phẩm');
    }
  }
}
