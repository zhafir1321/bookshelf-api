import { ApiProperty } from '@nestjs/swagger';
import { Book } from 'generated/prisma';

export class QueryCategoryDto {
  name?: string | { contains: string; mode?: 'insensitive' | 'default' };
}

export class ResponseCategoryDto {
  id: number;
  name: string;
}

export class ResponseCategoryWithBooksDto {
  id: number;
  name: string;
  books: Book[];
}

export class ResponseCategoriesDto {
  message: string;
  error: string | null;
  data: ResponseCategoryDto[];
}
