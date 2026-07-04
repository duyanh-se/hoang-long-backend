import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { RequestSource } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { ConsultationResponseDto } from './dto/consultation-response.dto';
import { ConsultationsListResponseDto } from './dto/consultations-list-response.dto';
import { CreateCartConsultationRequestDto } from './dto/create-cart-consultation-request.dto';

@Injectable()
export class ConsultationsService {
  constructor(private readonly prisma: PrismaService) {}

  async createCartCheckout(
    dto: CreateCartConsultationRequestDto,
  ): Promise<ConsultationResponseDto> {
    const productIds = [...new Set(dto.items.map((item) => item.productId))];
    const products = await this.prisma.product.findMany({
      where: { id: { in: productIds }, isActive: true },
      select: { id: true },
    });
    const existingProductIds = new Set(products.map((product) => product.id));
    const missingProductIds = productIds.filter(
      (productId) => !existingProductIds.has(productId),
    );

    if (missingProductIds.length > 0) {
      throw new BadRequestException(
        `Sản phẩm không tồn tại hoặc ngừng kinh doanh: ${missingProductIds.join(', ')}`,
      );
    }

    const request = await this.prisma.consultationRequest.create({
      data: {
        source: RequestSource.CART_CHECKOUT,
        address: dto.address,
        message: dto.note,
        customer: {
          connectOrCreate: {
            where: { phoneNumber: dto.phoneNumber },
            create: {
              fullName: dto.fullName,
              phoneNumber: dto.phoneNumber,
              email: dto.email ?? null,
            },
          },
        },
        items: {
          create: dto.items.map((item) => ({
            quantity: item.quantity,
            product: { connect: { id: item.productId } },
          })),
        },
      },
      include: this.getConsultationInclude(),
    });

    await this.prisma.customer.update({
      where: { phoneNumber: dto.phoneNumber },
      data: {
        fullName: dto.fullName,
        email: dto.email ?? null,
      },
    });

    return ConsultationResponseDto.fromEntity(request);
  }

  async findAll(): Promise<ConsultationsListResponseDto> {
    const requests = await this.prisma.consultationRequest.findMany({
      include: this.getConsultationInclude(),
      orderBy: { createdAt: 'desc' },
    });

    return new ConsultationsListResponseDto({
      items: requests.map((request) =>
        ConsultationResponseDto.fromEntity(request),
      ),
      total: requests.length,
    });
  }

  async findOne(id: string): Promise<ConsultationResponseDto> {
    const request = await this.prisma.consultationRequest.findUnique({
      where: { id },
      include: this.getConsultationInclude(),
    });

    if (!request) {
      throw new NotFoundException('Không tìm thấy đơn tư vấn / đặt hàng');
    }

    return ConsultationResponseDto.fromEntity(request);
  }

  private getConsultationInclude() {
    return {
      customer: true,
      items: {
        include: {
          product: true,
        },
      },
    } as const;
  }
}
