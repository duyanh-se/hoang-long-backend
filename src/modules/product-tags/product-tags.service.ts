import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, ProductTag } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateProductTagRequestDto } from './dto/create-product-tag-request.dto';
import { DeleteProductTagResponseDto } from './dto/delete-product-tag-response.dto';
import { GetProductTagsRequestDto } from './dto/get-product-tags-request.dto';
import { ProductTagResponseDto } from './dto/product-tag-response.dto';
import { ProductTagsListResponseDto } from './dto/product-tags-list-response.dto';
import { UpdateProductTagRequestDto } from './dto/update-product-tag-request.dto';

function isPrismaKnownRequestError(
  error: unknown,
): error is Prisma.PrismaClientKnownRequestError {
  return error instanceof Prisma.PrismaClientKnownRequestError;
}

@Injectable()
export class ProductTagsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    dto: CreateProductTagRequestDto,
  ): Promise<ProductTagResponseDto> {
    try {
      const tag = await this.prisma.productTag.create({
        data: dto,
        include: { _count: { select: { products: true } } },
      });

      return ProductTagResponseDto.fromEntity(tag);
    } catch (error: unknown) {
      if (isPrismaKnownRequestError(error) && error.code === 'P2002') {
        throw new ConflictException('Tên hoặc slug tag đã tồn tại');
      }

      throw error;
    }
  }

  async findAll(
    query: GetProductTagsRequestDto,
  ): Promise<ProductTagsListResponseDto> {
    const where: Prisma.ProductTagWhereInput = query.search
      ? {
          OR: [
            { name: { contains: query.search, mode: 'insensitive' } },
            { slug: { contains: query.search, mode: 'insensitive' } },
          ],
        }
      : {};

    const tags = await this.prisma.productTag.findMany({
      where,
      include: { _count: { select: { products: true } } },
      orderBy: { name: 'asc' },
    });

    return new ProductTagsListResponseDto({
      items: tags.map((tag) => ProductTagResponseDto.fromEntity(tag)),
      total: tags.length,
    });
  }

  async findOne(id: string): Promise<ProductTagResponseDto> {
    const tag = await this.prisma.productTag.findUnique({
      where: { id },
      include: { _count: { select: { products: true } } },
    });

    if (!tag) {
      throw new NotFoundException('Không tìm thấy tag sản phẩm');
    }

    return ProductTagResponseDto.fromEntity(tag);
  }

  async update(
    id: string,
    dto: UpdateProductTagRequestDto,
  ): Promise<ProductTagResponseDto> {
    await this.ensureExists(id);

    try {
      const tag = await this.prisma.productTag.update({
        where: { id },
        data: dto,
        include: { _count: { select: { products: true } } },
      });

      return ProductTagResponseDto.fromEntity(tag);
    } catch (error: unknown) {
      if (isPrismaKnownRequestError(error) && error.code === 'P2002') {
        throw new ConflictException('Tên hoặc slug tag đã tồn tại');
      }

      throw error;
    }
  }

  async remove(id: string): Promise<DeleteProductTagResponseDto> {
    await this.ensureExists(id);

    const deletedTag: ProductTag = await this.prisma.productTag.delete({
      where: { id },
    });

    return new DeleteProductTagResponseDto({
      success: true,
      message: 'Xóa tag sản phẩm thành công',
      data: ProductTagResponseDto.fromEntity(deletedTag),
    });
  }

  private async ensureExists(id: string): Promise<void> {
    const existing = await this.prisma.productTag.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existing) {
      throw new NotFoundException('Không tìm thấy tag sản phẩm');
    }
  }
}
