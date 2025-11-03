import { Keyv } from 'keyv';

import KeyvRedis from '@keyv/redis';
import { Cache, createCache } from 'cache-manager';

const DEFAULT_TTL_MS = 5 * 60 * 1000; // 5 minutes in milliseconds

export class CacheController {
  private cache: Cache;
  private static instance: CacheController;

  private constructor() {
    this.cache = createCache({
      ttl: DEFAULT_TTL_MS,
      stores: [
        new Keyv({
          store: new KeyvRedis(
            `redis://${process.env.REDIS_HOST ?? 'localhost'}:${process.env.REDIS_PORT || '6379'}`,
          ),
        }),
      ],
    });
  }

  static getInstance() {
    if (!CacheController.instance) {
      CacheController.instance = new CacheController();
    }

    return CacheController.instance;
  }

  public async get<T>(key: string): Promise<T | undefined> {
    return await this.cache.get<T>(key);
  }

  public async set<T>(key: string, value: T, ttl = DEFAULT_TTL_MS): Promise<void> {
    await this.cache.set(key, value, ttl);
  }

  public async del(key: string): Promise<void> {
    await this.cache.del(key);
  }
}
