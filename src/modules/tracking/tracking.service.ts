import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateTrackingEventRequestDto } from './dto/create-tracking-event-request.dto';

function getTrackingPayload(dto: CreateTrackingEventRequestDto) {
  const payload: Record<string, unknown> = { ...(dto.payload ?? {}) };

  if (dto.path) {
    payload.path = dto.path;
  }

  if (dto.url) {
    payload.url = dto.url;
  }

  return payload as Prisma.InputJsonObject;
}

@Injectable()
export class TrackingService {
  constructor(private readonly prisma: PrismaService) {}

  async createEvent(
    dto: CreateTrackingEventRequestDto,
    requestMeta: { ipAddress?: string; userAgent?: string },
  ) {
    const payload = getTrackingPayload(dto);

    await this.prisma.visitorSession.upsert({
      where: { id: dto.sessionId },
      update: {
        ipAddress: requestMeta.ipAddress,
        userAgent: requestMeta.userAgent,
      },
      create: {
        id: dto.sessionId,
        ipAddress: requestMeta.ipAddress,
        userAgent: requestMeta.userAgent,
      },
    });

    const event = await this.prisma.trackingEvent.create({
      data: {
        sessionId: dto.sessionId,
        eventType: dto.eventType,
        payload,
      },
    });

    return {
      id: event.id,
      sessionId: event.sessionId,
      eventType: event.eventType,
      createdAt: event.createdAt,
    };
  }
}
