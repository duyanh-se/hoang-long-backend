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
import { CreateProductCategoryRequestDto } from './dto/create-product-category-request.dto';
import { DeleteProductCategoryResponseDto } from './dto/delete-product-category-response.dto';
import { GetProductCategoriesRequestDto } from './dto/get-product-categories-request.dto';
import { ProductCategoriesListResponseDto } from './dto/product-categories-list-response.dto';
import { ProductCategoryResponseDto } from './dto/product-category-response.dto';
import { UpdateProductCategoryRequestDto } from './dto/update-product-category-request.dto';
import { ProductCategoriesService } from './product-categories.service';

@ApiTags('Product Categories')
@Controller('product-categories')
export class ProductCategoriesController {
  constructor(
    private readonly productCategoriesService: ProductCategoriesService,
  ) {}

  @Get()
  @ApiOkResponse({ type: ProductCategoriesListResponseDto })
  findAll(@Query() query: GetProductCategoriesRequestDto) {
    return this.productCategoriesService.findAll(query);
  }

  @Get(':id')
  @ApiOkResponse({ type: ProductCategoryResponseDto })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.productCategoriesService.findOne(id);
  }

  @Post()
  @ApiCreatedResponse({ type: ProductCategoryResponseDto })
  create(@Body() dto: CreateProductCategoryRequestDto) {
    return this.productCategoriesService.create(dto);
  }

  @Patch(':id')
  @ApiOkResponse({ type: ProductCategoryResponseDto })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateProductCategoryRequestDto,
  ) {
    return this.productCategoriesService.update(id, dto);
  }

  @Delete(':id')
  @ApiOkResponse({ type: DeleteProductCategoryResponseDto })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.productCategoriesService.remove(id);
  }
}
