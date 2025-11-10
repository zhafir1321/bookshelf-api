import { HttpException, Injectable, Logger } from '@nestjs/common';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { CloudinaryService } from 'src/cloudinary/cloudinary.service';
import { RedisService } from 'src/redis/redis.service';

@Injectable()
export class BookService {
  constructor(
    private prisma: PrismaService,
    private cloudinaryService: CloudinaryService,
    private redisService: RedisService,
  ) {}
  private readonly logger = new Logger(BookService.name);

  private clearBookCache() {
    this.logger.debug('Clearing book-related cache in Redis');
    this.redisService.clearKeysByPattern('books:*').catch((error) => {
      this.logger.error('Error clearing book cache in Redis:', error);
    });
  }

  async create(createBookDto: CreateBookDto, file?: Express.Multer.File) {
    this.logger.debug('file upload started: ', file?.originalname);
    if (file) {
      this.logger.debug('Uploading file to Cloudinary...');
      try {
        const uploadResult = await this.cloudinaryService.uploadFile(file);
        this.logger.debug(
          `File uploaded to Cloudinary successfully: ${uploadResult.secure_url}`,
        );
        createBookDto.imageUrl = uploadResult.secure_url;
      } catch (error) {
        this.logger.error('Error uploading file to Cloudinary:', error);
        throw new HttpException('Failed to upload image to Cloudinary', 500);
      }
    }
    if (!createBookDto.title) {
      throw new HttpException('Title is required', 400);
    }

    if (!createBookDto.synopsis) {
      throw new HttpException('Synopsis is required', 400);
    }

    if (!createBookDto.authorId) {
      throw new HttpException('Author is required', 400);
    }

    if (!createBookDto.categoryId) {
      throw new HttpException('Category is required', 400);
    }

    const foundBook = await this.prisma.book.findFirst({
      where: {
        title: createBookDto.title,
      },
    });

    if (foundBook) {
      throw new HttpException('Book already exists', 400);
    }

    const book = await this.prisma.book.create({
      data: createBookDto,
    });
    this.clearBookCache();
    return book;
  }

  async findAll(name?: string, authorId?: number, categoryId?: number) {
    const cacheKey = `books:${name || 'all'}:${authorId || 'all'}:${categoryId || 'all'}`;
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
      where.title = { contains: name };
    }
    if (authorId) {
      where.authorId = authorId;
    }
    if (categoryId) {
      where.categoryId = categoryId;
    }
    const books = await this.prisma.book.findMany({
      where,
      include: { author: true, category: true },
    });

    try {
      await this.redisService.set(cacheKey, JSON.stringify(books), 1800);
      this.logger.debug('Books cached in Redis');
    } catch (error) {
      this.logger.error('Error caching books in Redis:', error);
    }
    return books;
  }

  async findOne(id: number) {
    const cacheKey = `book:${id}`;
    try {
      const cachedBook = await this.redisService.get(cacheKey);
      if (cachedBook) {
        this.logger.debug(`Returning book id=${id} from cache`);
        return JSON.parse(cachedBook);
      }
    } catch (error) {
      this.logger.error('Error retrieving book from cache:', error);
    }

    const book = await this.prisma.book.findUnique({
      where: { id },
      include: { author: true, category: true },
    });
    if (!book) {
      throw new HttpException('Book not found', 404);
    }

    try {
      await this.redisService.set(cacheKey, JSON.stringify(book), 1800);
      this.logger.debug(`Book id=${id} cached in Redis`);
    } catch (error) {
      this.logger.error('Error caching book in Redis:', error);
    }
    return book;
  }

  async update(id: number, updateBookDto: UpdateBookDto) {
    const foundBook = await this.prisma.book.findUnique({
      where: { id },
    });
    if (!foundBook) {
      throw new HttpException('Book not found', 404);
    }

    if (updateBookDto.title === '') {
      updateBookDto.title = foundBook.title;
    }

    if (updateBookDto.synopsis === '') {
      updateBookDto.synopsis = foundBook.synopsis;
    }

    if (updateBookDto.authorId === 0) {
      updateBookDto.authorId = foundBook.authorId;
    }

    if (updateBookDto.categoryId === 0) {
      updateBookDto.categoryId = foundBook.categoryId;
    }

    const existingBook = await this.prisma.book.findFirst({
      where: {
        title: updateBookDto.title,
        NOT: { id },
      },
    });

    if (existingBook) {
      throw new HttpException('Book with this title already exists', 400);
    }

    const book = await this.prisma.book.update({
      where: { id },
      data: updateBookDto,
    });
    this.clearBookCache();
    return book;
  }

  async remove(id: number) {
    const foundBook = await this.prisma.book.findUnique({
      where: { id },
    });
    if (!foundBook) {
      throw new HttpException('Book not found', 404);
    }

    return await this.prisma.book.delete({
      where: { id },
    });
  }
}
