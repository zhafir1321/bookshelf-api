import { Category } from 'generated/prisma';
import { Author } from 'src/author/entities/author.entity';

export class Book {
  id: number;
  title: string;
  synopsis: string;
  authorId: number;
  author: Author;
  categoryId: number;
  category: Category;
  createdAt: Date;
  updatedAt: Date;
}
