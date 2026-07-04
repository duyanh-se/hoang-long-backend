import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsEmail,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { CreateConsultationItemRequestDto } from './create-consultation-item-request.dto';

export class CreateCartConsultationRequestDto {
  @ApiProperty({ example: 'Nguyễn Văn A' })
  @IsString()
  fullName: string;

  @ApiProperty({ example: '0901234567' })
  @IsString()
  phoneNumber: string;

  @ApiPropertyOptional({ example: 'khachhang@example.com' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({ example: '123 Nguyễn Trãi, Quận 5, TP.HCM' })
  @IsString()
  address: string;

  @ApiPropertyOptional({
    example: 'Giao buổi chiều, tư vấn thêm loại nhớt phù hợp.',
  })
  @IsOptional()
  @IsString()
  note?: string;

  @ApiProperty({ type: [CreateConsultationItemRequestDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateConsultationItemRequestDto)
  items: CreateConsultationItemRequestDto[];
}
