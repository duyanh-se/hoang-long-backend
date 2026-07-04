import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { CreateProductTagRequestDto } from './dto/create-product-tag-request.dto';
import { DeleteProductTagResponseDto } from './dto/delete-product-tag-response.dto';
import { GetProductTagsRequestDto } from './dto/get-product-tags-request.dto';
import { ProductTagResponseDto } from './dto/product-tag-response.dto';
import { ProductTagsListResponseDto } from './dto/product-tags-list-response.dto';
import { UpdateProductTagRequestDto } from './dto/update-product-tag-request.dto';
import { ProductTagsService } from './product-tags.service';

@ApiTags('Product Tags')
@Controller('product-tags')
export class ProductTagsController {
  constructor(private readonly productTagsService: ProductTagsService) {}

  @Get()
  @ApiOkResponse({ type: ProductTagsListResponseDto })
  findAll(@Query() query: GetProductTagsRequestDto) {
    return this.productTagsService.findAll(query);
  }

  @Get(':id')
  @ApiOkResponse({ type: ProductTagResponseDto })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.productTagsService.findOne(id);
  }

  @Post()
  @ApiCreatedResponse({ type: ProductTagResponseDto })
  create(@Body() dto: CreateProductTagRequestDto) {
    return this.productTagsService.create(dto);
  }

  @Patch(':id')
  @ApiOkResponse({ type: ProductTagResponseDto })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateProductTagRequestDto,
  ) {
    return this.productTagsService.update(id, dto);
  }

  @Delete(':id')
  @ApiOkResponse({ type: DeleteProductTagResponseDto })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.productTagsService.remove(id);
  }
}
