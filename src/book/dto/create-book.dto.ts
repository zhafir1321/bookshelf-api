import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';

export class CreateBookDto {
  @ApiProperty({
    description: 'Title of the book',
    default: 'The Great Gatsby',
  })
  title: string;

  @ApiProperty({
    description: 'Synopsis of the book',
    default: 'A novel about the American dream and the roaring twenties.',
  })
  synopsis: string;

  @ApiProperty({
    description: 'ID of the author',
    default: 1,
  })
  @Transform(({ value }) => parseInt(value, 10))
  authorId: number;

  @ApiProperty({
    description: 'ID of the category',
    default: 1,
  })
  @Transform(({ value }) => parseInt(value, 10))
  categoryId: number;

  imageUrl?: string;
}
