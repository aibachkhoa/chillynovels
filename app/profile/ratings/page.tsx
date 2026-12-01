'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '../../lib/AuthContext';
import { ratingService } from '../../lib/ratingService';
import { Rating } from '../../models/novel';
import { Star, BookOpen, Edit3, Trash2 } from 'lucide-react';
import Link from 'next/link';

export default function MyRatingsPage() {
  const { user, loading } = useAuth();
  const [ratings, setRatings] = useState<Rating[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user && !loading) {
      loadRatings();
    }
  }, [user, loading]);

  const loadRatings = async () => {
    if (!user) return;
    
    try {
      setIsLoading(true);
      const userRatings = await ratingService.getUserRatings(user.uid);
      setRatings(userRatings);
    } catch (error) {
      // Error loading ratings
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteRating = async (novelId: string) => {
    if (!user || !confirm('Bạn có chắc muốn xóa đánh giá này?')) return;

    try {
      await ratingService.deleteRating(user.uid, novelId);
      setRatings(prev => prev.filter(rating => rating.novelId !== novelId));
    } catch (error) {
      // Error deleting rating
    }
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp) return '';
    return new Date(timestamp.toMillis()).toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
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
        <span className="ml-1 text-sm font-medium">{rating}/5</span>
      </div>
    );
  };

  if (loading || isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-64"></div>
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-white p-6 rounded-lg shadow">
                <div className="h-6 bg-gray-200 rounded w-48 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-32 mb-2"></div>
                <div className="h-16 bg-gray-200 rounded w-full"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Star className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Đăng nhập để xem đánh giá
          </h2>
          <p className="text-gray-600 mb-4">
            Đăng nhập để xem và quản lý các đánh giá của bạn
          </p>
          <Link
            href="/"
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            Về trang chủ
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Đánh giá của tôi</h1>
          <p className="text-gray-600">Quản lý các đánh giá bạn đã đưa ra</p>
        </div>

        {ratings.length === 0 ? (
          <div className="text-center py-12">
            <Star className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Chưa có đánh giá nào
            </h3>
            <p className="text-gray-600 mb-4">
              Bắt đầu đọc và đánh giá những truyện yêu thích
            </p>
            <Link
              href="/"
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              Khám phá truyện
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {ratings.map((rating) => (
              <div
                key={`${rating.novelId}_${rating.userId}`}
                className="bg-white p-6 rounded-lg shadow hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      {rating.novelTitle}
                    </h3>
                    
                    <div className="flex items-center gap-4 mb-3">
                      {renderStars(rating.rating)}
                      <span className="text-sm text-gray-500">
                        {formatDate(rating.updatedAt)}
                      </span>
                    </div>
                    
                    {rating.comment && (
                      <div className="bg-gray-50 p-3 rounded-lg mb-3">
                        <p className="text-gray-700 text-sm leading-relaxed">
                          "{rating.comment}"
                        </p>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-2 ml-4">
                    <Link
                      href={`/novel/${rating.novelId}`}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Xem truyện"
                    >
                      <BookOpen className="w-5 h-5" />
                    </Link>
                    
                    <button
                      onClick={() => handleDeleteRating(rating.novelId)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Xóa đánh giá"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}