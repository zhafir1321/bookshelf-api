import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CategoryService } from './category.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { AuthGuard } from 'src/auth/auth.guard';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { ResponseCategoriesDto } from './dto/response-category.dto';

@UseGuards(AuthGuard)
@ApiBearerAuth()
@Controller('category')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Post()
  async create(@Body() createCategoryDto: CreateCategoryDto) {
    return await this.categoryService.create(createCategoryDto);
  }

  @Get()
  @ApiQuery({
    name: 'name',
    required: false,
  })
  async findAll(@Query('name') name: string): Promise<ResponseCategoriesDto> {
    const categories = await this.categoryService.findAll(name);
    return {
      message: 'Categories retrieved successfully',
      error: null,
      data: categories,
    };
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const category = await this.categoryService.findOne(+id);
    return {
      message: 'Category retrieved successfully',
      error: null,
      data: category,
    };
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateCategoryDto: UpdateCategoryDto,
  ) {
    await this.categoryService.update(+id, updateCategoryDto);
    return {
      message: 'Category updated successfully',
      error: null,
    };
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    await this.categoryService.remove(+id);
    return {
      message: 'Category deleted successfully',
      error: null,
    };
  }
}
