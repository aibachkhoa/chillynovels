// Cached Firestore service with Redis fallback
import { 
  getNovelDetail, 
  getChapterDetail, 
  getPopularNovels, 
  getTopRatedNovels, 
  getRecentNovels,
  searchNovels,
  FirestoreNovel 
} from './firestoreService';

// Redis cache interface - ONLY for chapter content and images
interface RedisCache {
  getCachedChapterContent(chapterId: string | number): Promise<string | null>;
  cacheChapterContent(chapterId: string | number, content: string, ttl: number): Promise<boolean>;
  getCachedImage(imagePath: string): Promise<string | null>;
  cacheImage(imagePath: string, imageData: string, ttl: number): Promise<boolean>;
}

// Get Redis cache instance - ONLY for chapter content and images
async function getRedisCache(): Promise<RedisCache | null> {
  try {
    const { modernRedisCache } = await import('./redisClient');
    return {
      getCachedChapterContent: async (chapterId: string | number) => {
        return await modernRedisCache.getCachedChapterContent(chapterId);
      },
      cacheChapterContent: async (chapterId: string | number, content: string, ttl: number) => {
        return await modernRedisCache.cacheChapterContent(chapterId, content, ttl);
      },
      getCachedImage: async (imagePath: string) => {
        return await modernRedisCache.getCachedImage(imagePath);
      },
      cacheImage: async (imagePath: string, imageData: string, ttl: number) => {
        return await modernRedisCache.cacheImage(imagePath, imageData, ttl);
      }
    };
  } catch (error) {
    return null;
  }
}

// Enhanced service with Redis caching
export class CachedFirestoreService {
  
  // Get novel - NO caching, direct from Firestore (includeHidden=false cho public, true cho admin)
  async getNovelById(novelId: string | number, useCache: boolean = true, includeHidden: boolean = false): Promise<FirestoreNovel | null> {
    try {
      const novel = await getNovelDetail(novelId.toString(), includeHidden);
      
      if (!novel) {
        return null;
      }

      return novel;
    } catch (error) {
      return null;
    }
  }

  // Get chapter content with Redis caching
  async getChapterContent(chapterId: string | number, useCache: boolean = true): Promise<string | null> {
    // Try Redis cache first if enabled
    if (useCache) {
      try {
        const redisCache = await getRedisCache();
        if (redisCache) {
          const cached = await redisCache.getCachedChapterContent(chapterId);
          if (cached) {
            // Cache hit for chapter content
            return cached;
          }
        }
      } catch (error) {
        // Redis cache read failed, falling back to Backblaze
      }
    }

    // If not in cache, return null - content will be fetched from Backblaze B2
    return null;
  }

  // Cache chapter content to Redis
  async cacheChapterContent(chapterId: string | number, content: string, useCache: boolean = true): Promise<boolean> {
    if (!useCache) return false;
    
    try {
      const redisCache = await getRedisCache();
      if (redisCache) {
        return await redisCache.cacheChapterContent(chapterId, content, 7200); // 2 hours
      }
    } catch (error) {
      // Redis cache write failed
    }
    return false;
  }

  // Get chapter metadata - NO caching, direct from Firestore
  async getChapterDetail(chapterId: string | number, novelId: string, sectionId: string, useCache: boolean = true): Promise<any | null> {
    // Always fetch from Firestore - no Redis caching for chapter metadata
    try {
      const chapter = await getChapterDetail(chapterId.toString(), novelId, sectionId);
      
      if (!chapter) {
        return null;
      }

      return chapter;
    } catch (error) {
      return null;
    }
  }

  // Get novels - NO caching, direct from Firestore
  async getNovels(cacheKey: string = 'all_novels', useCache: boolean = true): Promise<FirestoreNovel[]> {
    // Always fetch from Firestore - no Redis caching for novels
    try {
      const novels = await getPopularNovels(100); // Using getPopularNovels as fallback
      
      if (!novels || novels.length === 0) {
        return [];
      }

      return novels;
    } catch (error) {
      return [];
    }
  }

  // Get popular novels - NO caching, direct from Firestore
  async getPopularNovels(limitCount: number = 20, useCache: boolean = true): Promise<FirestoreNovel[]> {
    // Always fetch from Firestore - no Redis caching for popular novels
    try {
      const novels = await getPopularNovels(limitCount);
      
      if (!novels || novels.length === 0) {
        return [];
      }

      return novels;
    } catch (error) {
      return [];
    }
  }

  // Get top rated novels - NO caching, direct from Firestore
  async getTopRatedNovels(limitCount: number = 20, useCache: boolean = true): Promise<FirestoreNovel[]> {
    // Always fetch from Firestore - no Redis caching for top rated novels
    try {
      const novels = await getTopRatedNovels(limitCount);
      
      if (!novels || novels.length === 0) {
        return [];
      }

      return novels;
    } catch (error) {
      return [];
    }
  }

  // Get recent novels - NO caching, direct from Firestore
  async getRecentNovels(limitCount: number = 20, useCache: boolean = true): Promise<FirestoreNovel[]> {
    // Always fetch from Firestore - no Redis caching for recent novels
    try {
      const novels = await getRecentNovels(limitCount);
      
      if (!novels || novels.length === 0) {
        return [];
      }

      return novels;
    } catch (error) {
      return [];
    }
  }

  // Search novels - NO caching, direct from Firestore
  async searchNovels(keyword: string, limitCount: number = 10, useCache: boolean = true): Promise<FirestoreNovel[]> {
    // Always fetch from Firestore - no Redis caching for search results
    try {
      const novels = await searchNovels(keyword, limitCount);
      
      if (!novels || novels.length === 0) {
        return [];
      }

      return novels;
    } catch (error) {
      return [];
    }
  }
}

// Export singleton instance
export const cachedFirestoreService = new CachedFirestoreService();
