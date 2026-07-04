import { ApiProperty } from '@nestjs/swagger';
import { ConsultationResponseDto } from './consultation-response.dto';

export class ConsultationsListResponseDto {
  @ApiProperty({ type: [ConsultationResponseDto] })
  items: ConsultationResponseDto[];

  @ApiProperty({ example: 10 })
  total: number;

  constructor(partial: Partial<ConsultationsListResponseDto>) {
    Object.assign(this, partial);
  }
}
