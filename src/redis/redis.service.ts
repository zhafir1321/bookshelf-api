import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import * as Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private client: Redis.Redis;
  onModuleInit() {
    this.client = new Redis.Redis({
      host: process.env.REDIS_HOST || 'localhost',
      port: 6379,
    });

    this.client.on('connect', () => {
      this.logger.log('Connected to Redis server');
    });

    this.client.on('error', (error) => {
      this.logger.error('Redis connection error:', error);
    });
  }
  onModuleDestroy() {
    this.client.quit();
  }
  async set(key: string, value: string, ttlInSeconds: number): Promise<void> {
    await this.client.set(key, value, 'EX', ttlInSeconds);
  }

  async get(key: string): Promise<string | null> {
    return this.client.get(key);
  }

  async delete(key: string): Promise<number> {
    return this.client.del(key);
  }

  async clearKeysByPattern(pattern: string): Promise<void> {
    this.logger.debug(`Clearing keys with pattern: ${pattern}`);
    const stream = this.client.scanStream({
      match: pattern,
      count: 100,
    });

    return new Promise<void>((resolve, reject) => {
      const keysToDelete: string[] = [];

      stream.on('data', (keys: string[]) => {
        if (keys.length) {
          keysToDelete.push(...keys);
        }
      });

      stream.on('end', async () => {
        if (keysToDelete.length > 0) {
          this.logger.debug(`Deleting ${keysToDelete.length} keys`);
          const pipeline = this.client.pipeline();
          keysToDelete.forEach((key) => {
            pipeline.del(key);
          });
          await pipeline.exec();
          this.logger.debug('Keys deleted successfully');
        } else {
          this.logger.debug('No keys found to delete');
        }
        resolve();
      });
      stream.on('error', (error) => {
        this.logger.error('Error scanning keys:', error);
        reject(error);
      });
    });
  }
}
