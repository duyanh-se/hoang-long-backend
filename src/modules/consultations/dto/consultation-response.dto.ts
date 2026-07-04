import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type {
  ConsultationItem,
  ConsultationRequest,
  Customer,
  Product,
  RequestSource,
  RequestStatus,
} from '@prisma/client';

export type ConsultationEntity = ConsultationRequest & {
  customer: Customer;
  items: (ConsultationItem & { product: Product })[];
};

export class ConsultationCustomerResponseDto {
  @ApiProperty({ example: 'customer-id' })
  id: string;

  @ApiProperty({ example: 'Nguyễn Văn A' })
  fullName: string;

  @ApiProperty({ example: '0901234567' })
  phoneNumber: string;

  @ApiPropertyOptional({ example: 'khachhang@example.com' })
  email: string | null;
}

export class ConsultationItemResponseDto {
  @ApiProperty({ example: 'item-id' })
  id: string;

  @ApiProperty({ example: 1 })
  quantity: number;

  @ApiProperty({
    example: {
      id: 'product-id',
      name: 'Motul Scooter Expert LE 10W-40 0.8L',
      slug: 'motul-scooter-expert-le-10w-40-08l',
      price: 145000,
    },
  })
  product: {
    id: string;
    name: string;
    slug: string;
    price: number | null;
  };
}

export class ConsultationResponseDto {
  @ApiProperty({ example: 'request-id' })
  id: string;

  @ApiProperty({ type: ConsultationCustomerResponseDto })
  customer: ConsultationCustomerResponseDto;

  @ApiPropertyOptional({ example: '123 Nguyễn Trãi, Quận 5, TP.HCM' })
  address: string | null;

  @ApiPropertyOptional({ example: 'Giao buổi chiều.' })
  message: string | null;

  @ApiProperty({ example: 'CART_CHECKOUT' })
  source: RequestSource;

  @ApiProperty({ example: 'PENDING' })
  status: RequestStatus;

  @ApiProperty({ type: [ConsultationItemResponseDto] })
  items: ConsultationItemResponseDto[];

  @ApiProperty({ example: '2026-07-04T02:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2026-07-04T02:00:00.000Z' })
  updatedAt: Date;

  constructor(partial: Partial<ConsultationResponseDto>) {
    Object.assign(this, partial);
  }

  static fromEntity(entity: ConsultationEntity): ConsultationResponseDto {
    return new ConsultationResponseDto({
      id: entity.id,
      customer: {
        id: entity.customer.id,
        fullName: entity.customer.fullName,
        phoneNumber: entity.customer.phoneNumber,
        email: entity.customer.email,
      },
      address: entity.address,
      message: entity.message,
      source: entity.source,
      status: entity.status,
      items: entity.items.map((item) => ({
        id: item.id,
        quantity: item.quantity,
        product: {
          id: item.product.id,
          name: item.product.name,
          slug: item.product.slug,
          price:
            item.product.price === null
              ? null
              : Number(item.product.price.toString()),
        },
      })),
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    });
  }
}
