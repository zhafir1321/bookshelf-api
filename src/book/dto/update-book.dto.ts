import { PartialType } from '@nestjs/mapped-types';
import { CreateBookDto } from './create-book.dto';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateBookDto extends PartialType(CreateBookDto) {
  @ApiProperty({
    description: 'Title of the book',
    default: 'Harry Potter and the Chamber of Secrets',
  })
  title?: string;
  @ApiProperty({
    description: 'Synopsis of the book',
    default:
      'The second book in the Harry Potter series, featuring new adventures at Hogwarts.',
  })
  synopsis?: string;
  @ApiProperty({
    description: 'ID of the author',
    default: 2,
  })
  authorId?: number;
  @ApiProperty({
    description: 'ID of the category',
    default: 2,
  })
  categoryId?: number;
}
