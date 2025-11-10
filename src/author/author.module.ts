import { Module } from '@nestjs/common';
import { AuthorService } from './author.service';
import { AuthorController } from './author.controller';
import { PrismaService } from 'src/prisma/prisma.service';
import { RedisModule } from 'src/redis/redis.module';

@Module({
  controllers: [AuthorController],
  providers: [AuthorService, PrismaService],
  imports: [RedisModule],
})
export class AuthorModule {}
