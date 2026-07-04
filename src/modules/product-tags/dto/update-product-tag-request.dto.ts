import { PartialType } from '@nestjs/swagger';
import { CreateProductTagRequestDto } from './create-product-tag-request.dto';

export class UpdateProductTagRequestDto extends PartialType(
  CreateProductTagRequestDto,
) {}
