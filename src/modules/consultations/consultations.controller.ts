import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { ConsultationResponseDto } from './dto/consultation-response.dto';
import { ConsultationsListResponseDto } from './dto/consultations-list-response.dto';
import { CreateCartConsultationRequestDto } from './dto/create-cart-consultation-request.dto';
import { ConsultationsService } from './consultations.service';

@ApiTags('Consultations')
@Controller('consultations')
export class ConsultationsController {
  constructor(private readonly consultationsService: ConsultationsService) {}

  @Post('checkout')
  @ApiCreatedResponse({ type: ConsultationResponseDto })
  createCartCheckout(@Body() dto: CreateCartConsultationRequestDto) {
    return this.consultationsService.createCartCheckout(dto);
  }

  @Get()
  @ApiOkResponse({ type: ConsultationsListResponseDto })
  findAll() {
    return this.consultationsService.findAll();
  }

  @Get(':id')
  @ApiOkResponse({ type: ConsultationResponseDto })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.consultationsService.findOne(id);
  }
}
