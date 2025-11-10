import { Module } from '@nestjs/common';
import { BookService } from './book.service';
import { BookController } from './book.controller';
import { PrismaService } from 'src/prisma/prisma.service';
import { CloudinaryModule } from 'src/cloudinary/cloudinary.module';
import { RedisModule } from 'src/redis/redis.module';

@Module({
  controllers: [BookController],
  providers: [BookService, PrismaService],
  imports: [CloudinaryModule, RedisModule],
})
export class BookModule {}
