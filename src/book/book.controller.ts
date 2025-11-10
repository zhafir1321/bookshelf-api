import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  UseInterceptors,
  Logger,
  BadRequestException,
  UploadedFile,
} from '@nestjs/common';
import { BookService } from './book.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { AuthGuard } from 'src/auth/auth.guard';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiQuery } from '@nestjs/swagger';
import { ResponseBookDto } from './dto/response-book.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { CloudinaryService } from 'src/cloudinary/cloudinary.service';

@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('book')
export class BookController {
  private readonly logger = new Logger(BookController.name);
  constructor(private bookService: BookService) {}

  @Post()
  @ApiBody({
    description: 'Create Book DTO with optional image file',
    schema: {
      type: 'object',
      properties: {
        title: { type: 'string', example: 'The Great Gatsby' },
        synopsis: {
          type: 'string',
          example: 'A novel about the American dream and the roaring twenties.',
        },
        authorId: { type: 'number', example: 1 },
        categoryId: { type: 'number', example: 1 },
        image: {
          type: 'string',
          format: 'binary',
          description: 'Optional image file for the book cover',
        },
      },
      required: ['title', 'synopsis', 'authorId', 'categoryId'],
    },
  })
  @UseInterceptors(FileInterceptor('image'))
  @ApiConsumes('multipart/form-data')
  async create(
    @Body() createBookDto: CreateBookDto,
    @UploadedFile() image?: Express.Multer.File,
  ): Promise<ResponseBookDto> {
    await this.bookService.create(createBookDto, image);
    return {
      message: 'Book created successfully',
      error: null,
      data: null,
    };
  }

  @Get()
  @ApiQuery({ name: 'title', required: false, type: String })
  @ApiQuery({ name: 'author', required: false, type: Number })
  @ApiQuery({ name: 'category', required: false, type: Number })
  async findAll(
    @Query('title') title: string,
    @Query('author') authorId: number,
    @Query('category') category: number,
  ): Promise<ResponseBookDto> {
    const books = await this.bookService.findAll(title, authorId, category);
    return {
      message: 'Books retrieved successfully',
      error: null,
      data: books,
    };
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<ResponseBookDto> {
    const book = await this.bookService.findOne(+id);
    return {
      message: 'Book retrieved successfully',
      error: null,
      data: book,
    };
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateBookDto: UpdateBookDto) {
    await this.bookService.update(+id, updateBookDto);
    return {
      message: 'Book updated successfully',
      error: null,
      data: null,
    };
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    await this.bookService.remove(+id);
    return {
      message: 'Book deleted successfully',
      error: null,
      data: null,
    };
  }
}
