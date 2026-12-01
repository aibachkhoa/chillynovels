// Rating service for Firebase Firestore
// Reads go directly to Firestore; writes go through /api/ratings so that
// rating statistics are computed on the server and cannot be forged.
import {
  doc,
  getDoc,
  collection,
  query,
  where,
  getDocs,
  orderBy,
  limit,
} from 'firebase/firestore';
import { auth, db } from './firebase';
import { Rating, RatingStats } from '../models/novel';

class RatingService {
  private readonly RATINGS_KEY = 'chillynovels_ratings';
  private readonly STATS_KEY = 'chillynovels_rating_stats';

  // Check if Firebase is properly configured and accessible
  private isFirebaseConfigured(): boolean {
    try {
      // First check environment variables
      const hasEnvVars = !!(
        process.env.NEXT_PUBLIC_FIREBASE_API_KEY &&
        process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN &&
        process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID &&
        db
      );
      
      if (!hasEnvVars) {
        return false;
      }

      // Check if the env vars look valid (not placeholder text)
      const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY || '';
      const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || '';
      
      if (apiKey.includes('your_api_key') || 
          apiKey.includes('AIzaSyBxxxxxxxxxxxxxxxxxxxxxx') ||
          projectId.includes('your_project_id') ||
          apiKey.length < 20) {
        return false;
      }

      return true;
    } catch (error) {
      return false;
    }
  }

  // Get localStorage ratings
  private getLocalRatings(): any {
    if (typeof window === 'undefined') return {};
    try {
      const data = localStorage.getItem(this.RATINGS_KEY);
      return data ? JSON.parse(data) : {};
    } catch (error) {
      return {};
    }
  }

  // Save to localStorage
  private saveLocalRating(userId: string, novelId: string, rating: any): void {
    if (typeof window === 'undefined') return;
    try {
      const ratings = this.getLocalRatings();
      ratings[`${userId}_${novelId}`] = {
        ...rating,
        id: `${userId}_${novelId}`,
        createdAt: rating.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      localStorage.setItem(this.RATINGS_KEY, JSON.stringify(ratings));
    } catch (error) {
      // Could not save rating to localStorage
    }
  }

  // Authenticated call to the ratings API
  private async callRatingsApi(method: 'POST' | 'DELETE', init: { body?: unknown; novelId?: string }): Promise<void> {
    const currentUser = auth.currentUser;
    if (!currentUser) throw new Error('Not signed in');
    const idToken = await currentUser.getIdToken();
    const url = method === 'DELETE'
      ? `/api/ratings?novelId=${encodeURIComponent(init.novelId || '')}`
      : '/api/ratings';
    const res = await fetch(url, {
      method,
      headers: {
        Authorization: `Bearer ${idToken}`,
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: init.body ? JSON.stringify(init.body) : undefined,
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || 'Rating request failed');
    }
  }

  private removeLocalRating(userId: string, novelId: string): void {
    if (typeof window === 'undefined') return;
    try {
      const ratings = this.getLocalRatings();
      delete ratings[`${userId}_${novelId}`];
      localStorage.setItem(this.RATINGS_KEY, JSON.stringify(ratings));
    } catch (error) {
      // ignore
    }
  }

  // Submit or update user's rating for a novel (server computes stats)
  async submitRating(
    userId: string,
    novelId: string,
    novelTitle: string,
    rating: number,
    comment?: string
  ): Promise<void> {
    // Validation
    if (!userId || !novelId || !novelTitle) {
      throw new Error('Missing required parameters');
    }
    if (rating < 1 || rating > 5 || !Number.isInteger(rating)) {
      throw new Error('Rating must be an integer between 1 and 5');
    }
    if (comment && comment.length > 500) {
      throw new Error('Comment must be less than 500 characters');
    }

    await this.callRatingsApi('POST', { body: { novelId, rating, comment: comment || '' } });

    // Keep the local cache in sync for fast reads
    this.saveLocalRating(userId, novelId, {
      userId,
      novelId,
      novelTitle,
      rating,
      comment: comment || '',
    });
  }

  // Get user's rating for a specific novel
  async getUserRating(userId: string, novelId: string): Promise<Rating | null> {
    // Always try localStorage first to avoid Firebase permission errors
    try {
      const ratings = this.getLocalRatings();
      const ratingKey = `${userId}_${novelId}`;
      const localRating = ratings[ratingKey];
      
      if (localRating) {
        return localRating;
      }
      
      // Only try Firebase if localStorage is empty AND Firebase is properly configured
      if (!this.isFirebaseConfigured()) {
        return null;
      }

      const ratingRef = doc(db, 'ratings', `${userId}_${novelId}`);
      const ratingDoc = await getDoc(ratingRef);
      
      if (ratingDoc.exists()) {
        const firebaseRating = { id: ratingDoc.id, ...ratingDoc.data() } as unknown as Rating;
        // Save to localStorage for next time
        this.saveLocalRating(userId, novelId, firebaseRating);
        return firebaseRating;
      }
      
      return null;
    } catch (error: any) {
      // Fallback to localStorage
      try {
        const ratings = this.getLocalRatings();
        const ratingKey = `${userId}_${novelId}`;
        return ratings[ratingKey] || null;
      } catch (localError) {
        return null;
      }
    }
  }

  // Calculate stats from localStorage
  private calculateLocalStats(novelId: string): RatingStats {
    const ratings = this.getLocalRatings();
    const novelRatings = Object.values(ratings).filter((r: any) => r.novelId === novelId);
    
    if (novelRatings.length === 0) {
      return {
        averageRating: 0,
        totalRatings: 0,
        ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
      };
    }

    const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    let totalSum = 0;

    novelRatings.forEach((rating: any) => {
      distribution[rating.rating as keyof typeof distribution]++;
      totalSum += rating.rating;
    });

    return {
      averageRating: totalSum / novelRatings.length,
      totalRatings: novelRatings.length,
      ratingDistribution: distribution
    };
  }

  // Get rating statistics for a novel (simplified version for display)
  async getNovelRating(novelId: string): Promise<{ avg_rating: number; total_ratings: number }> {
    try {
      const stats = await this.getRatingStats(novelId);
      return {
        avg_rating: stats?.averageRating || 0,
        total_ratings: stats?.totalRatings || 0
      };
    } catch (error) {
      return { avg_rating: 0, total_ratings: 0 };
    }
  }

  // Get rating statistics for a novel
  async getRatingStats(novelId: string): Promise<RatingStats | null> {
    if (!this.isFirebaseConfigured()) {
      return this.calculateLocalStats(novelId);
    }
    try {
      const statsDoc = await getDoc(doc(db, 'ratingStats', novelId));
      if (statsDoc.exists()) {
        const data = statsDoc.data();
        return {
          averageRating: data.averageRating || 0,
          totalRatings: data.totalRatings || 0,
          ratingDistribution: data.ratingDistribution || { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
        };
      }
      return { averageRating: 0, totalRatings: 0, ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } };
    } catch (error: any) {
      return this.calculateLocalStats(novelId);
    }
  }

  // Get recent ratings for a novel (for reviews section)
  async getRecentRatings(novelId: string, limitCount: number = 10): Promise<Rating[]> {
    try {
      // Always try localStorage first
      const ratings = this.getLocalRatings();
      const localRatings = Object.values(ratings)
        .filter((r: any) => r.novelId === novelId && r.comment && r.comment.trim() !== '')
        .sort((a: any, b: any) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
        .slice(0, limitCount) as Rating[];

      // Always try Firebase if configured, regardless of local data
      if (!this.isFirebaseConfigured()) {
        return localRatings;
      }

      // Only try Firebase if we need more data and Firebase is configured
      
      // First, get all ratings for this novel
      const allRatingsQuery = query(
        collection(db, 'ratings'),
        where('novelId', '==', novelId),
        orderBy('updatedAt', 'desc'),
        limit(limitCount * 2) // Get more to filter for comments
      );
      
      const querySnapshot = await getDocs(allRatingsQuery);
      
      // Filter for ratings with comments
      const firebaseRatings = querySnapshot.docs
        .map(doc => {
          const data = doc.data();
          return {
            id: doc.id,
            ...data
          } as unknown as Rating;
        })
        .filter(rating => rating.comment && rating.comment.trim() !== '')
        .slice(0, limitCount);

      // Merge and deduplicate local and Firebase ratings
      const allRatings = [...localRatings];
      firebaseRatings.forEach(fbRating => {
        const exists = allRatings.some(localRating => 
          localRating.userId === fbRating.userId && localRating.novelId === fbRating.novelId
        );
        if (!exists) {
          allRatings.push(fbRating);
        }
      });

      const finalRatings = allRatings
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
        .slice(0, limitCount);
      return finalRatings;
        
    } catch (error: any) {
      // Always fallback to localStorage
      try {
        const ratings = this.getLocalRatings();
        return Object.values(ratings)
          .filter((r: any) => r.novelId === novelId && r.comment && r.comment.trim() !== '')
          .sort((a: any, b: any) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
          .slice(0, limitCount) as Rating[];
      } catch (localError) {
        return [];
      }
    }
  }

  // Get all ratings by a user
  async getUserRatings(userId: string, limitCount: number = 20): Promise<Rating[]> {
    try {
      const ratingsQuery = query(
        collection(db, 'ratings'),
        where('userId', '==', userId),
        orderBy('updatedAt', 'desc'),
        limit(limitCount)
      );
      
      const querySnapshot = await getDocs(ratingsQuery);
      
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as unknown as Rating));
    } catch (error) {
      return [];
    }
  }

  // Delete user's rating (server recomputes stats)
  async deleteRating(userId: string, novelId: string): Promise<void> {
    await this.callRatingsApi('DELETE', { novelId });
    this.removeLocalRating(userId, novelId);
  }

  // Format rating display
  formatRating(rating: number): string {
    return rating.toFixed(1);
  }

  // Get rating color based on value
  getRatingColor(rating: number): string {
    if (rating >= 4.5) return 'text-green-600';
    if (rating >= 3.5) return 'text-blue-600';
    if (rating >= 2.5) return 'text-yellow-600';
    if (rating >= 1.5) return 'text-orange-600';
    return 'text-red-600';
  }
}

export const ratingService = new RatingService();