// Rating service for Firebase Firestore
import { 
  doc, 
  setDoc, 
  getDoc, 
  collection, 
  query, 
  where, 
  getDocs,
  orderBy,
  limit,
  serverTimestamp,
  runTransaction,
  increment
} from 'firebase/firestore';
import { db } from './firebase';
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

  // Submit or update user's rating for a novel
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

    // Prepare rating data
    const ratingData = {
      userId,
      novelId,
      novelTitle,
      rating,
      comment: comment || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Try Firebase first, fallback to localStorage
    if (!this.isFirebaseConfigured()) {
      this.saveLocalRating(userId, novelId, ratingData);
      return;
    }

    try {
      const ratingRef = doc(db, 'ratings', `${userId}_${novelId}`);
      const existingRating = await getDoc(ratingRef);
      
      const ratingData: Partial<Rating> = {
        userId,
        novelId,
        novelTitle,
        rating,
        comment: comment || '',
        updatedAt: serverTimestamp(),
      };

      if (!existingRating.exists()) {
        ratingData.createdAt = serverTimestamp();
      }

      // Use transaction to update rating and stats atomically
      await runTransaction(db, async (transaction) => {
        const statsRef = doc(db, 'ratingStats', novelId);
        const statsDoc = await transaction.get(statsRef);
        
        // Update individual rating
        transaction.set(ratingRef, ratingData);
        
        // Update rating statistics
        if (existingRating.exists()) {
          // Update existing rating - need to adjust stats
          const oldRating = existingRating.data().rating;
          
          if (statsDoc.exists()) {
            const stats = statsDoc.data();
            const distribution = stats.ratingDistribution || { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
            
            // Remove old rating from distribution
            distribution[oldRating as keyof typeof distribution] = Math.max(0, (distribution[oldRating as keyof typeof distribution] || 0) - 1);
            // Add new rating to distribution
            distribution[rating as keyof typeof distribution] = (distribution[rating as keyof typeof distribution] || 0) + 1;
            
            const totalRatings = stats.totalRatings || 0;
            const currentSum = (stats.averageRating || 0) * totalRatings;
            const newSum = currentSum - oldRating + rating;
            const newAverage = totalRatings > 0 ? newSum / totalRatings : rating;
            
            transaction.update(statsRef, {
              averageRating: newAverage,
              ratingDistribution: distribution,
              updatedAt: serverTimestamp(),
            });
          }
        } else {
          // New rating
          if (statsDoc.exists()) {
            const stats = statsDoc.data();
            const distribution = stats.ratingDistribution || { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
            distribution[rating as keyof typeof distribution] = (distribution[rating as keyof typeof distribution] || 0) + 1;
            
            const totalRatings = (stats.totalRatings || 0) + 1;
            const currentSum = (stats.averageRating || 0) * (totalRatings - 1);
            const newSum = currentSum + rating;
            const newAverage = newSum / totalRatings;
            
            transaction.update(statsRef, {
              averageRating: newAverage,
              totalRatings: totalRatings,
              ratingDistribution: distribution,
              updatedAt: serverTimestamp(),
            });
          } else {
            // First rating for this novel
            const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
            distribution[rating as keyof typeof distribution] = 1;
            
            transaction.set(statsRef, {
              novelId,
              averageRating: rating,
              totalRatings: 1,
              ratingDistribution: distribution,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        }
      });
      
    } catch (error: any) {
      // Check if it's a Firebase permission error
      if (error?.code === 'permission-denied' || error?.message?.includes('Missing or insufficient permissions')) {
        this.saveLocalRating(userId, novelId, ratingData);
        return;
      }

      // Other Firebase errors - also fallback to localStorage
      if (error?.code?.startsWith('auth/') || error?.code?.startsWith('firestore/')) {
        this.saveLocalRating(userId, novelId, ratingData);
        return;
      }
      
      throw error;
    }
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
    try {
      // Always calculate from localStorage first (more reliable and faster)
      const localStats = this.calculateLocalStats(novelId);
      
      // If we have local data or Firebase isn't configured, return local stats
      if (localStats.totalRatings > 0 || !this.isFirebaseConfigured()) {
        return localStats;
      }

      // Only try Firebase if no local data and Firebase is configured
      const statsRef = doc(db, 'ratingStats', novelId);
      const statsDoc = await getDoc(statsRef);
      
      if (statsDoc.exists()) {
        const data = statsDoc.data();
        return {
          averageRating: data.averageRating || 0,
          totalRatings: data.totalRatings || 0,
          ratingDistribution: data.ratingDistribution || { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
        };
      }
      
      return localStats; // Return empty local stats if Firebase has no data
    } catch (error: any) {
      
      // Always fallback to localStorage calculation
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

  // Delete user's rating
  async deleteRating(userId: string, novelId: string): Promise<void> {
    try {
      const ratingRef = doc(db, 'ratings', `${userId}_${novelId}`);
      const existingRating = await getDoc(ratingRef);
      
      if (!existingRating.exists()) return;
      
      const rating = existingRating.data().rating;
      
      await runTransaction(db, async (transaction) => {
        const statsRef = doc(db, 'ratingStats', novelId);
        const statsDoc = await transaction.get(statsRef);
        
        // Delete the rating
        transaction.delete(ratingRef);
        
        // Update statistics
        if (statsDoc.exists()) {
          const stats = statsDoc.data();
          const distribution = stats.ratingDistribution || { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
          
          // Remove rating from distribution
          distribution[rating as keyof typeof distribution] = Math.max(0, (distribution[rating as keyof typeof distribution] || 0) - 1);
          
          const totalRatings = Math.max(0, (stats.totalRatings || 0) - 1);
          
          if (totalRatings === 0) {
            transaction.update(statsRef, {
              averageRating: 0,
              totalRatings: 0,
              ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
              updatedAt: serverTimestamp(),
            });
          } else {
            const currentSum = (stats.averageRating || 0) * (totalRatings + 1);
            const newSum = currentSum - rating;
            const newAverage = newSum / totalRatings;
            
            transaction.update(statsRef, {
              averageRating: newAverage,
              totalRatings: totalRatings,
              ratingDistribution: distribution,
              updatedAt: serverTimestamp(),
            });
          }
        }
      });
    } catch (error) {
      throw error;
    }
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