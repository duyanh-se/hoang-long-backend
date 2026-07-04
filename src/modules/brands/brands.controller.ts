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
import { BrandsService } from './brands.service';
import { BrandResponseDto } from './dto/brand-response.dto';
import { BrandsListResponseDto } from './dto/brands-list-response.dto';
import { CreateBrandRequestDto } from './dto/create-brand-request.dto';
import { DeleteBrandResponseDto } from './dto/delete-brand-response.dto';
import { GetBrandsRequestDto } from './dto/get-brands-request.dto';
import { UpdateBrandRequestDto } from './dto/update-brand-request.dto';

@ApiTags('Brands')
@Controller('brands')
export class BrandsController {
  constructor(private readonly brandsService: BrandsService) {}

  @Get()
  @ApiOkResponse({ type: BrandsListResponseDto })
  findAll(@Query() query: GetBrandsRequestDto) {
    return this.brandsService.findAll(query);
  }

  @Get(':id')
  @ApiOkResponse({ type: BrandResponseDto })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.brandsService.findOne(id);
  }

  @Post()
  @ApiCreatedResponse({ type: BrandResponseDto })
  create(@Body() dto: CreateBrandRequestDto) {
    return this.brandsService.create(dto);
  }

  @Patch(':id')
  @ApiOkResponse({ type: BrandResponseDto })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateBrandRequestDto,
  ) {
    return this.brandsService.update(id, dto);
  }

  @Delete(':id')
  @ApiOkResponse({ type: DeleteBrandResponseDto })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.brandsService.remove(id);
  }
}
