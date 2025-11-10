import { HttpException, Injectable, Logger } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateUserDto } from 'src/user/dto/create-user.dto';
import * as bcrypt from 'bcrypt';
import { LoginAuthDto, ResponseLoginAuthDto } from './dto/login-auth.dto';
import { UserService } from 'src/user/user.service';
import { RegisterUserDto } from './dto/register-auth.dto';
import { User } from 'generated/prisma';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    private userService: UserService,
    private jwtService: JwtService,
  ) {}
  private readonly logger = new Logger(AuthService.name);

  async register(createAuthDto: RegisterUserDto) {
    const existingUser =
      await this.userService.findByEmailOrUsernameForRegistration(
        createAuthDto.email,
        createAuthDto.username,
      );

    if (existingUser) {
      if (existingUser.email === createAuthDto.email) {
        throw new HttpException('Email already in use', 400);
      }
      if (existingUser.username === createAuthDto.username) {
        throw new HttpException('Username already in use', 400);
      }
    }

    const hashedPassword = await bcrypt.hash(createAuthDto.password, 10);
    createAuthDto.password = hashedPassword;
    createAuthDto.role = 'USER';

    return this.userService.create(createAuthDto);
  }

  async login(loginDto: LoginAuthDto): Promise<string> {
    const { username_or_email, password } = loginDto;
    const user =
      await this.userService.findOneByEmailOrUsername(username_or_email);

    if (!user) {
      throw new HttpException('Invalid email/username or password', 401);
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new HttpException('Invalid email/username or password', 401);
    }

    const payload = {
      sub: user.id,
      name: user.name,
      username: user.username,
      email: user.email,
    };

    const token = this.jwtService.sign(payload);

    return token;
  }
}
