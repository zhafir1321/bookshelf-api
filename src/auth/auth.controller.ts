import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Logger,
  UseGuards,
  Request,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginAuthDto, ResponseLoginAuthDto } from './dto/login-auth.dto';
import {
  RegisterUserDto,
  ResponseRegisterUserDto,
} from './dto/register-auth.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}
  private readonly logger = new Logger(AuthController.name);

  @Post('/register')
  async create(
    @Body() createAuthDto: RegisterUserDto,
  ): Promise<ResponseRegisterUserDto> {
    this.logger.log('Starting user registration process');
    await this.authService.register(createAuthDto);
    this.logger.log('User registration process completed successfully');
    return {
      message: 'User registered successfully',
      error: null,
    };
  }

  @Post('/login')
  async login(@Body() loginDto: LoginAuthDto): Promise<ResponseLoginAuthDto> {
    this.logger.log('Starting user login process');
    const result = await this.authService.login(loginDto);
    return {
      message: 'Login successful',
      error: null,
      token: result,
    };
  }
}
