'use client';

import { useState, useEffect } from 'react';
import { Star, StarHalf } from 'lucide-react';
import { useAuth } from '../lib/AuthContext';
import { ratingService } from '../lib/ratingService';
import { Rating, RatingStats } from '../models/novel';

interface StarRatingProps {
  novelId: string;
  novelTitle: string;
  readonly?: boolean;
  size?: 'sm' | 'md' | 'lg';
  showStats?: boolean;
  className?: string;
}

export default function StarRating({ 
  novelId, 
  novelTitle, 
  readonly = false, 
  size = 'md',
  showStats = false,
  className = '' 
}: StarRatingProps) {
  const { user } = useAuth();
  const [userRating, setUserRating] = useState<Rating | null>(null);
  const [stats, setStats] = useState<RatingStats | null>(null);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [comment, setComment] = useState('');
  const [showCommentInput, setShowCommentInput] = useState(false);
  const [showOfflineMode, setShowOfflineMode] = useState(false);

  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5', 
    lg: 'w-6 h-6'
  };

  useEffect(() => {
    loadRatingData();
  }, [novelId, user]);

  const loadRatingData = async () => {
    try {
      // Load stats for all users
      const ratingStats = await ratingService.getRatingStats(novelId);
      setStats(ratingStats);

      // Load user's rating if logged in
      if (user) {
        const userRatingData = await ratingService.getUserRating(user.uid, novelId);
        setUserRating(userRatingData);
        if (userRatingData?.comment) {
          setComment(userRatingData.comment);
        }
      }
    } catch (error) {
      // Error loading rating data
    }
  };

  const handleRatingClick = async (rating: number) => {
    if (readonly || !user || isLoading || rating < 1 || rating > 5) return;

    setIsLoading(true);
    try {
      await ratingService.submitRating(user.uid, novelId, novelTitle, rating, comment);
      await loadRatingData(); // Reload to get updated stats
      setShowCommentInput(true);
      
      // Show success notification briefly
      setShowOfflineMode(true);
      setTimeout(() => setShowOfflineMode(false), 3000);
    } catch (error) {
      alert('Không thể gửi đánh giá. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCommentSubmit = async () => {
    if (!user || !userRating) return;

    if (comment.length > 500) {
      alert('Nhận xét không được vượt quá 500 ký tự.');
      return;
    }

    setIsLoading(true);
    try {
      await ratingService.submitRating(user.uid, novelId, novelTitle, userRating.rating, comment);
      await loadRatingData();
      setShowCommentInput(false);
    } catch (error) {
      alert('Không thể lưu nhận xét. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  };

  const renderStar = (position: number, rating: number, interactive: boolean = false) => {
    const filled = rating >= position;
    const halfFilled = rating >= position - 0.5 && rating < position;
    
    return (
      <button
        key={position}
        onClick={() => interactive && handleRatingClick(position)}
        onMouseEnter={() => interactive && setHoveredRating(position)}
        onMouseLeave={() => interactive && setHoveredRating(0)}
        disabled={readonly || !user || isLoading}
        className={`
          ${interactive ? 'cursor-pointer hover:scale-110 transition-transform' : 'cursor-default'}
          ${readonly || !user ? 'opacity-75' : ''}
          disabled:cursor-not-allowed
        `}
      >
        {halfFilled ? (
          <StarHalf className={`${sizeClasses[size]} fill-yellow-400 text-yellow-400`} />
        ) : (
          <Star 
            className={`
              ${sizeClasses[size]} 
              ${filled ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}
            `}
          />
        )}
      </button>
    );
  };

  const displayRating = hoveredRating > 0 ? hoveredRating : (userRating?.rating || (stats?.averageRating || 0));
  const canRate = Boolean(user && !readonly);

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <div className="flex items-center gap-2">
        <div 
          className="flex items-center gap-1"
          onMouseLeave={() => setHoveredRating(0)}
        >
          {[1, 2, 3, 4, 5].map(position => 
            renderStar(position, displayRating, canRate)
          )}
        </div>
        
        {stats && (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <span className={`font-medium ${ratingService.getRatingColor(stats.averageRating)}`}>
              {ratingService.formatRating(stats.averageRating)}
            </span>
            {showStats && (
              <span className="text-gray-500">
                ({stats.totalRatings} đánh giá)
              </span>
            )}
          </div>
        )}
      </div>

      {!readonly && user && (
        <div className="text-xs text-gray-500">
          {userRating 
            ? 'Bạn đã đánh giá truyện này' 
            : 'Nhấn vào sao để đánh giá'
          }
        </div>
      )}

      {!readonly && !user && (
        <div className="text-xs text-gray-500">
          Đăng nhập để đánh giá truyện
        </div>
      )}

      {/* Comment Input */}
      {showCommentInput && userRating && (
        <div className="mt-2 p-3 bg-gray-50 rounded-lg">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Nhận xét của bạn (tùy chọn):
          </label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Chia sẻ cảm nhận của bạn về truyện..."
            className="w-full p-2 border border-gray-300 rounded-md text-sm resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            rows={3}
            maxLength={500}
          />
          <div className="flex justify-between items-center mt-2">
            <span className="text-xs text-gray-500">
              {comment.length}/500 ký tự
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setShowCommentInput(false)}
                className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800"
              >
                Bỏ qua
              </button>
              <button
                onClick={handleCommentSubmit}
                disabled={isLoading}
                className="px-3 py-1 bg-blue-500 text-white text-sm rounded hover:bg-blue-600 disabled:opacity-50"
              >
                {isLoading ? 'Đang lưu...' : 'Lưu nhận xét'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rating Distribution (if showStats is true) */}
      {showStats && stats && stats.totalRatings > 0 && (
        <div className="mt-3 space-y-1">
          <div className="text-sm font-medium text-gray-700">Phân bố đánh giá:</div>
          {[5, 4, 3, 2, 1].map(star => {
            const count = stats.ratingDistribution[star as keyof typeof stats.ratingDistribution];
            const percentage = stats.totalRatings > 0 ? (count / stats.totalRatings) * 100 : 0;
            
            return (
              <div key={star} className="flex items-center gap-2 text-xs">
                <span className="w-8">{star}★</span>
                <div className="flex-1 bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-yellow-400 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <span className="w-8 text-gray-600">{count}</span>
              </div>
            );
          })}
        </div>
      )}

      {/* Success notification */}
      {showOfflineMode && (
        <div className="mt-2 text-xs text-green-600 bg-green-50 px-2 py-1 rounded flex items-center gap-1">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
          Đánh giá đã được lưu
        </div>
      )}
    </div>
  );
}