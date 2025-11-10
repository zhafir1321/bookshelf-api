import { ApiProperty } from '@nestjs/swagger';

export class CreateAuthorDto {
  @ApiProperty({
    default: 'J.K. Rowling',
    description: 'Name of the author',
  })
  name: string;
}
