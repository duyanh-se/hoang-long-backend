import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EventType } from '@prisma/client';
import {
  IsEnum,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';

export class CreateTrackingEventRequestDto {
  @ApiProperty({
    example: '8ffcf621-0c33-47d7-a82b-28e6de7d4892',
    description: 'Client-generated visitor session id stored in localStorage.',
  })
  @IsUUID()
  sessionId: string;

  @ApiProperty({ enum: EventType, example: EventType.PAGE_VIEW })
  @IsEnum(EventType)
  eventType: EventType;

  @ApiPropertyOptional({ example: '/' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  path?: string;

  @ApiPropertyOptional({ example: 'https://example.com/products' })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  url?: string;

  @ApiPropertyOptional({
    example: {
      label: 'Xem sản phẩm',
      target: 'hero-primary-cta',
      scrollDepth: 75,
    },
  })
  @IsOptional()
  @IsObject()
  payload?: Record<string, unknown>;
}
