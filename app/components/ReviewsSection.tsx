'use client';

import { useEffect, useState } from 'react';
import { ratingService } from '../lib/ratingService';
import { Rating } from '../models/novel';
import { Star, User } from 'lucide-react';

interface ReviewsSectionProps {
  novelId: string;
  className?: string;
}

export default function ReviewsSection({ novelId, className = '' }: ReviewsSectionProps) {
  const [reviews, setReviews] = useState<Rating[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadReviews();
  }, [novelId]);

  const loadReviews = async () => {
    try {
      setIsLoading(true);
      const reviewsData = await ratingService.getRecentRatings(novelId, 5);
      setReviews(reviewsData);
    } catch (error) {
      // Silently handle error
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp) return '';
    
    try {
      // Handle Firestore Timestamp
      if (timestamp.toMillis) {
        return new Date(timestamp.toMillis()).toLocaleDateString('vi-VN', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        });
      }
      
      // Handle string timestamp
      if (typeof timestamp === 'string') {
        return new Date(timestamp).toLocaleDateString('vi-VN', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        });
      }
      
      // Handle number timestamp
      if (typeof timestamp === 'number') {
        return new Date(timestamp).toLocaleDateString('vi-VN', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        });
      }
      
      return '';
    } catch (error) {
      return '';
    }
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map(star => (
          <Star
            key={star}
            className={`w-4 h-4 ${
              star <= rating 
                ? 'fill-yellow-400 text-yellow-400' 
                : 'text-gray-300'
            }`}
          />
        ))}
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className={`${className}`}>
        <h3 className="text-lg font-semibold mb-4">Nhận xét từ độc giả</h3>
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
                <div className="flex-1">
                  <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-32 mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-full"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (reviews.length === 0) {
    return (
      <div className={`${className}`}>
        <h3 className="text-lg font-semibold mb-4">Nhận xét từ độc giả</h3>
        <div className="text-center py-8 text-gray-500">
          <User className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p>Chưa có nhận xét nào cho truyện này.</p>
          <p className="text-sm">Hãy là người đầu tiên đánh giá!</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`${className}`}>
      <h3 className="text-lg font-semibold mb-4">
        Nhận xét từ độc giả ({reviews.length})
      </h3>
      
      <div className="space-y-4">
        {reviews.map((review, index) => (
          <div key={index} className="bg-white p-4 rounded-lg border border-gray-200">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                <User className="w-6 h-6 text-white" />
              </div>
              
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {renderStars(review.rating)}
                    <span className="text-sm text-gray-600">
                      {formatDate(review.updatedAt)}
                    </span>
                  </div>
                </div>
                
                {review.comment && (
                  <p className="text-gray-700 text-sm leading-relaxed">
                    {review.comment}
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {reviews.length >= 5 && (
        <div className="text-center mt-4">
          <button
            onClick={loadReviews}
            className="text-blue-500 hover:text-blue-600 text-sm font-medium"
          >
            Xem thêm nhận xét
          </button>
        </div>
      )}
    </div>
  );
}