import { Author } from 'src/author/entities/author.entity';
import { Category } from 'src/category/entities/category.entity';
import { Book } from '../entities/book.entity';

export class ResponseBookDto {
  message: string;
  error: string | null;
  data: Book | Book[] | null;
}
