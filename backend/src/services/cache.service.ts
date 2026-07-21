import Redis from 'ioredis';
import { ICacheService } from '../interfaces';

export class CacheService implements ICacheService {
  private client: Redis;

  constructor(redisUrl: string) {
    this.client = new Redis(redisUrl);
    this.client.on('connect', () => console.log('CacheService: connected to Redis'));
    this.client.on('error', (err) => console.error('CacheService: Redis error', err));
  }

  async get<T>(key: string): Promise<T | null> {
    try {
      const raw = await this.client.get(key);
      if (!raw) return null;
      return JSON.parse(raw) as T;
    } catch (err) {
      console.error(`CacheService: get error key=${key}`, err);
      return null;
    }
  }

  async set<T>(key: string, value: T, ttlSeconds: number): Promise<void> {
    try {
      const raw = JSON.stringify(value);
      await this.client.setex(key, ttlSeconds, raw);
    } catch (err) {
      console.error(`CacheService: set error key=${key}`, err);
    }
  }

  async del(pattern: string): Promise<void> {
    try {
      const stream = this.client.scanStream({ match: pattern, count: 100 });
      const pipeline = this.client.pipeline();
      let keysCount = 0;

      stream.on('data', (keys: string[]) => {
        if (keys.length > 0) {
          keys.forEach((key) => pipeline.del(key));
          keysCount += keys.length;
        }
      });

      return new Promise((resolve, reject) => {
        stream.on('end', () => {
          if (keysCount > 0) {
            pipeline.exec().catch(reject);
          }
          resolve();
        });
        stream.on('error', reject);
      });
    } catch (err) {
      console.error(`CacheService: del error pattern=${pattern}`, err);
    }
  }
}

export function scoreboardCacheKey(sport: string, league: string, date?: string): string {
  const parts = ['scoreboard', sport, league];
  if (date) parts.push(date);
  return parts.join(':');
}

export function eventCacheKey(eventId: number): string {
  return `event:${eventId}`;
}
