import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Brand, Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { BrandResponseDto } from './dto/brand-response.dto';
import { BrandsListResponseDto } from './dto/brands-list-response.dto';
import { CreateBrandRequestDto } from './dto/create-brand-request.dto';
import { DeleteBrandResponseDto } from './dto/delete-brand-response.dto';
import { GetBrandsRequestDto } from './dto/get-brands-request.dto';
import { UpdateBrandRequestDto } from './dto/update-brand-request.dto';

function isPrismaKnownRequestError(
  error: unknown,
): error is Prisma.PrismaClientKnownRequestError {
  return error instanceof Prisma.PrismaClientKnownRequestError;
}

@Injectable()
export class BrandsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateBrandRequestDto): Promise<BrandResponseDto> {
    try {
      const brand = await this.prisma.brand.create({
        data: dto,
        include: { _count: { select: { products: true } } },
      });

      return BrandResponseDto.fromEntity(brand);
    } catch (error: unknown) {
      if (isPrismaKnownRequestError(error) && error.code === 'P2002') {
        throw new ConflictException('Tên hoặc slug thương hiệu đã tồn tại');
      }

      throw error;
    }
  }

  async findAll(query: GetBrandsRequestDto): Promise<BrandsListResponseDto> {
    const where: Prisma.BrandWhereInput = query.search
      ? {
          OR: [
            { name: { contains: query.search, mode: 'insensitive' } },
            { slug: { contains: query.search, mode: 'insensitive' } },
          ],
        }
      : {};

    const brands = await this.prisma.brand.findMany({
      where,
      include: { _count: { select: { products: true } } },
      orderBy: { name: 'asc' },
    });

    return new BrandsListResponseDto({
      items: brands.map((brand) => BrandResponseDto.fromEntity(brand)),
      total: brands.length,
    });
  }

  async findOne(id: string): Promise<BrandResponseDto> {
    const brand = await this.prisma.brand.findUnique({
      where: { id },
      include: { _count: { select: { products: true } } },
    });

    if (!brand) {
      throw new NotFoundException('Không tìm thấy thương hiệu');
    }

    return BrandResponseDto.fromEntity(brand);
  }

  async update(
    id: string,
    dto: UpdateBrandRequestDto,
  ): Promise<BrandResponseDto> {
    await this.ensureExists(id);

    try {
      const brand = await this.prisma.brand.update({
        where: { id },
        data: dto,
        include: { _count: { select: { products: true } } },
      });

      return BrandResponseDto.fromEntity(brand);
    } catch (error: unknown) {
      if (isPrismaKnownRequestError(error) && error.code === 'P2002') {
        throw new ConflictException('Tên hoặc slug thương hiệu đã tồn tại');
      }

      throw error;
    }
  }

  async remove(id: string): Promise<DeleteBrandResponseDto> {
    await this.ensureExists(id);

    const deletedBrand: Brand = await this.prisma.brand.delete({
      where: { id },
    });

    return new DeleteBrandResponseDto({
      success: true,
      message: 'Xóa thương hiệu thành công',
      data: BrandResponseDto.fromEntity(deletedBrand),
    });
  }

  private async ensureExists(id: string): Promise<void> {
    const existing = await this.prisma.brand.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existing) {
      throw new NotFoundException('Không tìm thấy thương hiệu');
    }
  }
}
