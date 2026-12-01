// Upstash Redis client
import { Redis } from '@upstash/redis';

const isServer = typeof window === 'undefined';
const isBuildTime = process.env.NEXT_PHASE === 'phase-production-build';

// Create Upstash Redis instance
let redis: Redis | null = null;

export const getRedisClient = async (): Promise<Redis | null> => {
  if (!isServer) {
    return null;
  }

  // Skip Redis during build time
  if (isBuildTime) {
    return null;
  }

  // Return existing connection if available
  if (redis) {
    return redis;
  }

  // Check for Upstash Redis environment variables
  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL;
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!upstashUrl || !upstashToken) {
    return null;
  }

  try {
    redis = new Redis({
      url: upstashUrl,
      token: upstashToken,
    });
    return redis;
  } catch (error) {
    redis = null;
    return null;
  }
};

// Redis utility functions with Upstash fallback
export class ModernRedisCache {
  private client: Redis | null = null;

  constructor() {
    // Initialize client lazily
  }

  // Get Redis client instance
  private async getClient(): Promise<Redis | null> {
    if (!this.client) {
      this.client = await getRedisClient();
    }
    return this.client;
  }

  // Check if Redis is available and connected
  private async isRedisAvailable(): Promise<boolean> {
    const client = await this.getClient();
    return client !== null;
  }

  // Generic cache methods with Upstash fallback
  async get<T>(key: string): Promise<T | null> {
    if (!(await this.isRedisAvailable())) {
      return null; // Graceful fallback - return null to trigger database query
    }
    
    try {
      const client = await this.getClient();
      if (!client) return null;
      
      const data = await client.get(key);
      return data as T | null;
    } catch (error) {
      // Silently handle Redis errors, return null for fallback
      return null;
    }
  }

  async set(key: string, value: any, ttlSeconds?: number): Promise<boolean> {
    if (!(await this.isRedisAvailable())) {
      return false; // Don't cache, but don't break the app
    }
    
    try {
      const client = await this.getClient();
      if (!client) return false;
      
      if (ttlSeconds) {
        await client.setex(key, ttlSeconds, value);
      } else {
        await client.set(key, value);
      }
      return true;
    } catch (error) {
      // Silently handle Redis errors
      return false;
    }
  }

  async del(key: string): Promise<boolean> {
    if (!(await this.isRedisAvailable())) {
      return false; // Cache invalidation failed, but app continues
    }
    
    try {
      const client = await this.getClient();
      if (!client) return false;
      
      await client.del(key);
      return true;
    } catch (error) {
      // Silently handle Redis errors
      return false;
    }
  }

  async exists(key: string): Promise<boolean> {
    if (!(await this.isRedisAvailable())) {
      return false; // If Redis is down, assume key doesn't exist
    }
    
    try {
      const client = await this.getClient();
      if (!client) return false;
      
      const result = await client.exists(key);
      return result === 1;
    } catch (error) {
      // Silently handle Redis errors
      return false;
    }
  }

  async flushPattern(pattern: string): Promise<boolean> {
    try {
      const client = await this.getClient();
      if (!client) return false;
      
      const keys = await client.keys(pattern);
      if (keys.length > 0) {
        await client.del(...keys);
      }
      return true;
    } catch (error) {
      // Silently handle Redis errors
      return false;
    }
  }

  // Chapter content cache methods - ONLY for chapter content
  async cacheChapterContent(chapterId: string | number, content: string, ttl: number = 7200): Promise<boolean> {
    const key = `chapter_content:${chapterId}`;
    return this.set(key, content, ttl);
  }

  async getCachedChapterContent(chapterId: string | number): Promise<string | null> {
    const key = `chapter_content:${chapterId}`;
    return this.get(key);
  }

  async invalidateChapterContent(chapterId: string | number): Promise<boolean> {
    const key = `chapter_content:${chapterId}`;
    return this.del(key);
  }

  // Image cache methods - ONLY for images
  async cacheImage(imagePath: string, imageData: string, ttl: number = 14400): Promise<boolean> {
    const key = `image:${imagePath}`;
    return this.set(key, imageData, ttl);
  }

  async getCachedImage(imagePath: string): Promise<string | null> {
    const key = `image:${imagePath}`;
    return this.get(key);
  }

  async invalidateImage(imagePath: string): Promise<boolean> {
    const key = `image:${imagePath}`;
    return this.del(key);
  }

  // Disabled methods - return false/null to indicate no caching
  async cacheNovel(novelId: string | number, novelData: any, ttl: number = 7200): Promise<boolean> {
    return false; // Disabled
  }

  async getCachedNovel(novelId: string | number): Promise<any | null> {
    return null; // Disabled
  }

  async invalidateNovel(novelId: string | number): Promise<boolean> {
    return false; // Disabled
  }

  async cacheComments(novelId: string | number, comments: any[], ttl: number = 3600): Promise<boolean> {
    return false; // Disabled
  }

  async getCachedComments(novelId: string | number): Promise<any[] | null> {
    return null; // Disabled
  }

  async invalidateComments(novelId: string | number): Promise<boolean> {
    return false; // Disabled
  }

  async cachePopularNovels(novels: any[], ttl: number = 14400): Promise<boolean> {
    return false; // Disabled
  }

  async getCachedPopularNovels(): Promise<any[] | null> {
    return null; // Disabled
  }

  async cacheUserProgress(userId: string, novelId: string | number, progress: any, ttl: number = 7200): Promise<boolean> {
    return false; // Disabled
  }

  async getCachedUserProgress(userId: string, novelId: string | number): Promise<any | null> {
    return null; // Disabled
  }

  async createSession(sessionId: string, userData: any, ttl: number = 86400): Promise<boolean> {
    return false; // Disabled
  }

  async getSession(sessionId: string): Promise<any | null> {
    return null; // Disabled
  }

  async destroySession(sessionId: string): Promise<boolean> {
    return false; // Disabled
  }

  async checkRateLimit(identifier: string, maxRequests: number = 100, windowSeconds: number = 3600): Promise<{ allowed: boolean; remaining: number }> {
    return { allowed: true, remaining: 0 }; // Disabled
  }
}

// Export singleton instance
export const modernRedisCache = new ModernRedisCache();

// Upstash Redis doesn't need explicit connection management
// The REST API handles connection pooling automatically