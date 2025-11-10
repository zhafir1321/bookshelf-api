import { ApiProperty } from '@nestjs/swagger';

export class LoginAuthDto {
  @ApiProperty({
    description: 'The username or email of the user',
    default: 'johndoe',
    type: String,
  })
  username_or_email: string;
  @ApiProperty({
    description: 'The password of the user',
    default: 'securePassword123',
    type: String,
  })
  password: string;
}

export class ResponseLoginAuthDto {
  message: string;
  error: string | null;
  token: string | null;
}
