import { HttpException, Injectable, Logger } from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import {
  QueryCategoryDto,
  ResponseCategoryDto,
  ResponseCategoryWithBooksDto,
} from './dto/response-category.dto';
import { RedisService } from 'src/redis/redis.service';

@Injectable()
export class CategoryService {
  constructor(
    private prisma: PrismaService,
    private redisService: RedisService,
  ) {}
  private readonly logger = new Logger(CategoryService.name);

  async create(createCategoryDto: CreateCategoryDto) {
    this.logger.debug('Creating a new category: ', createCategoryDto);
    if (!createCategoryDto.name) {
      throw new HttpException('Category name is required', 400);
    }

    const foundCategory = await this.findOneByName(createCategoryDto.name);
    if (foundCategory) {
      throw new HttpException('Category name already exists', 400);
    }

    return this.prisma.category.create({ data: createCategoryDto });
  }

  async findAll(name: string) {
    this.logger.debug('Finding all categories with name filter: ', name);
    const cacheKey = name ? `categories:${name}` : 'categories:all';
    try {
      const cachedBooks = await this.redisService.get(cacheKey);
      if (cachedBooks) {
        this.logger.debug('Returning books from cache');
        return JSON.parse(cachedBooks);
      }
    } catch (error) {
      this.logger.error('Error retrieving books from cache:', error);
    }

    const where: any = {};
    if (name) {
      where.name = { contains: name };
    }
    const categories = await this.prisma.category.findMany({ where });
    try {
      await this.redisService.set(cacheKey, JSON.stringify(categories), 300);
      this.logger.debug('Categories cached in Redis with key: ' + cacheKey);
    } catch (error) {
      this.logger.error('Error caching categories in Redis:', error);
    }
    return categories;
  }

  async findOne(id: number): Promise<ResponseCategoryWithBooksDto> {
    const cacheKey = `category:${id}`;
    try {
      const cachedCategory = await this.redisService.get(cacheKey);
      if (cachedCategory) {
        this.logger.debug('Returning category from cache');
        return JSON.parse(cachedCategory);
      }
    } catch (error) {
      this.logger.error('Error retrieving category from cache:', error);
    }

    const categoryRaw = await this.prisma.category.findUnique({
      where: { id },
      include: { books: true },
    });
    if (!categoryRaw) {
      throw new HttpException('Category not found', 404);
    }
    const category: ResponseCategoryWithBooksDto = {
      id: categoryRaw.id,
      name: categoryRaw.name,
      books: categoryRaw.books,
    };
    try {
      await this.redisService.set(cacheKey, JSON.stringify(category), 300);
      this.logger.debug('Category cached in Redis with key: ' + cacheKey);
    } catch (error) {
      this.logger.error('Error caching category in Redis:', error);
    }
    return category;
  }

  async findOneByName(name: string): Promise<ResponseCategoryDto | null> {
    const categoryRaw = await this.prisma.category.findFirst({
      where: { name: name },
      include: { books: true },
    });
    this.logger.debug(categoryRaw);
    if (!categoryRaw) {
      return null;
    }
    return categoryRaw;
  }

  async update(id: number, updateCategoryDto: UpdateCategoryDto) {
    const foundCategory = await this.prisma.category.findUnique({
      where: { id },
    });
    if (!foundCategory) {
      throw new HttpException('Category not found', 404);
    }
    if (updateCategoryDto.name === '') {
      updateCategoryDto.name = foundCategory.name;
    }

    const duplicateCategory = await this.prisma.category.findFirst({
      where: {
        name: updateCategoryDto.name,
        NOT: { id: id },
      },
    });
    if (duplicateCategory) {
      throw new HttpException('Category name already exists', 400);
    }

    return await this.prisma.category.update({
      where: { id },
      data: updateCategoryDto,
    });
  }

  async remove(id: number) {
    const foundCategory = await this.prisma.category.findUnique({
      where: { id },
      include: { books: true },
    });
    if (!foundCategory) {
      throw new HttpException('Category not found', 404);
    }
    if (foundCategory.books.length > 0) {
      throw new HttpException(
        'Cannot delete category with associated books',
        400,
      );
    }
    return await this.prisma.category.delete({ where: { id } });
  }
}
