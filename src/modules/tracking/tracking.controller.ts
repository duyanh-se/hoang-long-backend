import { Body, Controller, Headers, Ip, Post } from '@nestjs/common';
import { ApiCreatedResponse, ApiTags } from '@nestjs/swagger';
import { CreateTrackingEventRequestDto } from './dto/create-tracking-event-request.dto';
import { TrackingService } from './tracking.service';

@ApiTags('Tracking')
@Controller('tracking')
export class TrackingController {
  constructor(private readonly trackingService: TrackingService) {}

  @Post('events')
  @ApiCreatedResponse({
    description: 'Tracking event recorded successfully.',
  })
  createEvent(
    @Body() dto: CreateTrackingEventRequestDto,
    @Ip() ipAddress: string,
    @Headers('user-agent') userAgent?: string,
  ) {
    return this.trackingService.createEvent(dto, {
      ipAddress,
      userAgent,
    });
  }
}
