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
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiBody,
  ApiConsumes,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { CreateProductRequestDto } from './dto/create-product-request.dto';
import { DeleteProductResponseDto } from './dto/delete-product-response.dto';
import { FeaturedProductsListResponseDto } from './dto/featured-products-list-response.dto';
import { GetFeaturedProductsRequestDto } from './dto/get-featured-products-request.dto';
import { GetProductsRequestDto } from './dto/get-products-request.dto';
import { ProductResponseDto } from './dto/product-response.dto';
import { ProductsListResponseDto } from './dto/products-list-response.dto';
import { UpdateProductRequestDto } from './dto/update-product-request.dto';
import { ProductsService } from './products.service';

const productMultipartSchema = {
  type: 'object',
  properties: {
    name: { type: 'string', example: 'Dầu nhớt Hoàng Long 10W-40' },
    slug: { type: 'string', example: 'dau-nhot-hoang-long-10w-40' },
    description: {
      type: 'string',
      example: 'Dầu nhớt phù hợp cho xe tay ga và xe số.',
    },
    price: { type: 'number', example: 120000 },
    image: { type: 'string', format: 'binary' },
    imageMimeType: { type: 'string', example: 'image/png' },
    specs: {
      type: 'string',
      example: '{"viscosity":"10W-40","type":"Tổng hợp toàn phần"}',
    },
    categoryId: {
      type: 'string',
      example: 'e6d2b2aa-ffa8-4e88-b127-1a2b3c4d5e6f',
    },
    brandId: {
      type: 'string',
      example: '9d2b3f4a-cf21-40e2-8acc-f0b1c2d3e4f5',
    },
    tagIds: {
      type: 'array',
      items: { type: 'string' },
      example: ['4a3b2c1d-5e6f-7a8b-9c0d-1e2f3a4b5c6d'],
    },
    isActive: { type: 'boolean', example: true },
  },
  required: ['name', 'slug'],
};

@ApiTags('Products')
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  @ApiOkResponse({ type: ProductsListResponseDto })
  findAll(@Query() query: GetProductsRequestDto) {
    return this.productsService.findAll(query);
  }

  @Get('featured')
  @ApiOkResponse({ type: FeaturedProductsListResponseDto })
  findFeatured(@Query() query: GetFeaturedProductsRequestDto) {
    return this.productsService.findFeatured(query);
  }

  @Get(':id')
  @ApiOkResponse({ type: ProductResponseDto })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.productsService.findOne(id);
  }

  @Post()
  @ApiConsumes('multipart/form-data')
  @ApiBody({ schema: productMultipartSchema })
  @ApiCreatedResponse({ type: ProductResponseDto })
  @UseInterceptors(FileInterceptor('image', { storage: memoryStorage() }))
  create(
    @Body() dto: CreateProductRequestDto,
    @UploadedFile() image?: Express.Multer.File,
  ) {
    return this.productsService.create({
      ...dto,
      imageBase64: image
        ? `data:${image.mimetype};base64,${image.buffer.toString('base64')}`
        : dto.imageBase64,
      imageMimeType: image?.mimetype ?? dto.imageMimeType,
    });
  }

  @Patch(':id')
  @ApiConsumes('multipart/form-data')
  @ApiBody({ schema: productMultipartSchema })
  @ApiOkResponse({ type: ProductResponseDto })
  @UseInterceptors(FileInterceptor('image', { storage: memoryStorage() }))
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateProductRequestDto,
    @UploadedFile() image?: Express.Multer.File,
  ) {
    return this.productsService.update(id, {
      ...dto,
      imageBase64: image
        ? `data:${image.mimetype};base64,${image.buffer.toString('base64')}`
        : dto.imageBase64,
      imageMimeType: image?.mimetype ?? dto.imageMimeType,
    });
  }

  @Delete(':id')
  @ApiOkResponse({ type: DeleteProductResponseDto })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.productsService.remove(id);
  }
}
