import { HttpException, Injectable, Logger } from '@nestjs/common';
import { CreateAuthorDto } from './dto/create-author.dto';
import { UpdateAuthorDto } from './dto/update-author.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { RedisService } from 'src/redis/redis.service';

@Injectable()
export class AuthorService {
  constructor(
    private prisma: PrismaService,
    private redisService: RedisService,
  ) {}
  private readonly logger = new Logger(AuthorService.name);

  async create(createAuthorDto: CreateAuthorDto) {
    if (!createAuthorDto.name) {
      throw new HttpException('Author name is required', 400);
    }

    const existingAuthor = await this.prisma.author.findFirst({
      where: { name: createAuthorDto.name },
    });
    if (existingAuthor) {
      throw new HttpException('Author already exists', 409);
    }

    return await this.prisma.author.create({ data: createAuthorDto });
  }

  async findAll(name?: string) {
    const cacheKey = name ? `authors:${name}` : 'authors:all';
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
    const author = await this.prisma.author.findMany({
      where,
      include: { books: true },
    });
    try {
      await this.redisService.set(cacheKey, JSON.stringify(author), 300);
      this.logger.debug('Authors cached in Redis with key: ' + cacheKey);
    } catch (error) {
      this.logger.error('Error caching authors in Redis:', error);
    }
    return author;
  }

  async findOne(id: number) {
    const cacheKey = `author:${id}`;
    try {
      const cachedAuthor = await this.redisService.get(cacheKey);
      if (cachedAuthor) {
        this.logger.debug('Returning author from cache');
        return JSON.parse(cachedAuthor);
      }
    } catch (error) {
      this.logger.error('Error retrieving author from cache:', error);
    }
    const author = await this.prisma.author.findUnique({ where: { id } });
    if (!author) {
      throw new HttpException('Author not found', 404);
    }
    try {
      await this.redisService.set(cacheKey, JSON.stringify(author), 300);
      this.logger.debug('Author cached in Redis with key: ' + cacheKey);
    } catch (error) {
      this.logger.error('Error caching author in Redis:', error);
    }
    return author;
  }

  async update(id: number, updateAuthorDto: UpdateAuthorDto) {
    const author = await this.prisma.author.findUnique({ where: { id } });
    if (!author) {
      throw new HttpException('Author not found', 404);
    }

    if (updateAuthorDto.name === '') {
      updateAuthorDto.name = author.name;
    }

    const existingAuthor = await this.prisma.author.findFirst({
      where: {
        name: updateAuthorDto.name,
        NOT: { id },
      },
    });
    if (existingAuthor) {
      throw new HttpException('Another author with the same name exists', 409);
    }

    return await this.prisma.author.update({
      where: { id },
      data: updateAuthorDto,
    });
  }

  async remove(id: number) {
    const author = await this.prisma.author.findUnique({
      where: { id },
      include: { books: true },
    });
    if (!author) {
      throw new HttpException('Author not found', 404);
    }

    if (author.books.length > 0) {
      throw new HttpException(
        'Cannot delete author with associated books',
        400,
      );
    }

    return await this.prisma.author.delete({ where: { id } });
  }
}
