import { HttpException, Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { QueryUserDto, ResponseUserDto } from './dto/reponse-user.dto';

@Injectable()
export class UserService {
  constructor(private prisma: PrismaService) {}

  create(createUserDto: CreateUserDto) {
    return this.prisma.user.create({ data: createUserDto });
  }

  async findAll(
    name?: string,
    email?: string,
    username?: string,
  ): Promise<ResponseUserDto[]> {
    const where: QueryUserDto = {};

    if (name) where.name = { contains: name };
    if (email) where.email = { contains: email };
    if (username) where.username = { contains: username };

    const users = await this.prisma.user.findMany({ where });
    return users.map((user) => ({
      id: user.id,
      username: user.username,
      email: user.email,
      name: user.name,
    }));
  }

  async findOneById(id: number) {
    const userRaw = await this.prisma.user.findUnique({ where: { id } });
    if (!userRaw) {
      throw new HttpException('User not found', 404);
    }
    const user: ResponseUserDto = {
      id: userRaw.id,
      username: userRaw.username,
      email: userRaw.email,
      name: userRaw.name,
    };
    return user;
  }

  async findOneByEmailOrUsername(identifier: string) {
    const userRaw = await this.prisma.user.findFirst({
      where: {
        OR: [{ email: identifier }, { username: identifier }],
      },
    });
    if (!userRaw) {
      return null;
    }
    return userRaw;
  }

  async findByEmailOrUsernameForRegistration(email: string, username: string) {
    return this.prisma.user.findFirst({
      where: {
        OR: [{ email }, { username }],
      },
    });
  }

  async findOneByEmail(email: string) {
    const userRaw = await this.prisma.user.findUnique({ where: { email } });
    if (!userRaw) {
      throw new HttpException('User not found', 404);
    }
    const user: ResponseUserDto = {
      id: userRaw.id,
      username: userRaw.username,
      email: userRaw.email,
      name: userRaw.name,
    };
    return user;
  }

  async findOneByUsername(username: string) {
    const userRaw = await this.prisma.user.findUnique({ where: { username } });
    if (!userRaw) {
      throw new HttpException('User not found', 404);
    }
    const user: ResponseUserDto = {
      id: userRaw.id,
      username: userRaw.username,
      email: userRaw.email,
      name: userRaw.name,
    };
    return user;
  }

  async update(id: number, updateUserDto: UpdateUserDto) {
    const [emailConflict, usernameConflict] = await Promise.all([
      updateUserDto.email
        ? this.prisma.user.findFirst({
            where: { email: updateUserDto.email, id: { not: id } },
          })
        : null,
      updateUserDto.username
        ? this.prisma.user.findFirst({
            where: { username: updateUserDto.username, id: { not: id } },
          })
        : null,
    ]);

    if (emailConflict) {
      throw new HttpException('Email already in use', 400);
    }

    if (usernameConflict) {
      throw new HttpException('Username already in use', 400);
    }

    if (updateUserDto.password) {
      updateUserDto.password = await bcrypt.hash(updateUserDto.password, 10);
    }

    return this.prisma.user.update({
      where: { id },
      data: updateUserDto,
    });
  }

  remove(id: number) {
    return `This action removes a #${id} user`;
  }
}
