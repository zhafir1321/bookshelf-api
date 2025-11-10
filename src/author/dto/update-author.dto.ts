import { ApiProperty, PartialType } from '@nestjs/swagger';
import { CreateAuthorDto } from './create-author.dto';

export class UpdateAuthorDto extends PartialType(CreateAuthorDto) {
  @ApiProperty({
    default: 'Zadie Smith',
    description: 'Name of the author',
    required: false,
  })
  name?: string | undefined;
}
